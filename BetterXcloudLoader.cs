using System;
using System.IO;
using System.Net.Http;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace XboxStream;

internal static class BetterXcloudLoader
{
    private const string ScriptUrl =
        "https://github.com/redphx/better-xcloud/releases/latest/download/better-xcloud.user.js";

    private const string CacheFileName = "better-xcloud.user.js";
    private const string ConfigFileName = "config.json";

    private sealed class AppConfig
    {
        public bool? BetterXcloud { get; set; }
    }

    public static bool IsEnabled(string[] args, string exeDir, string userDataFolder)
    {
        foreach (string arg in args)
        {
            if (string.Equals(arg, "--no-better-xcloud", StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            if (string.Equals(arg, "--better-xcloud", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        string[] configCandidates =
        {
            Path.Combine(exeDir, ConfigFileName),
            Path.Combine(userDataFolder, ConfigFileName)
        };

        foreach (string configPath in configCandidates)
        {
            if (!File.Exists(configPath))
            {
                continue;
            }

            try
            {
                string json = File.ReadAllText(configPath);
                var config = JsonSerializer.Deserialize<AppConfig>(
                    json,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                if (config?.BetterXcloud.HasValue == true)
                {
                    return config.BetterXcloud.Value;
                }
            }
            catch
            {
                // Ignore malformed config and fall back to default (enabled)
            }
        }

        return true;
    }

    public static async Task<string?> LoadWrappedScriptAsync(string userDataFolder)
    {
        string cachePath = Path.Combine(userDataFolder, CacheFileName);
        string? rawScript = await TryDownloadScriptAsync();

        if (!string.IsNullOrWhiteSpace(rawScript))
        {
            try
            {
                await File.WriteAllTextAsync(cachePath, rawScript);
            }
            catch
            {
                // Ignore cache write errors
            }
        }
        else if (File.Exists(cachePath))
        {
            try
            {
                rawScript = await File.ReadAllTextAsync(cachePath);
            }
            catch
            {
                rawScript = null;
            }
        }

        if (string.IsNullOrWhiteSpace(rawScript))
        {
            return null;
        }

        return WrapUserscript(rawScript);
    }

    private static async Task<string?> TryDownloadScriptAsync()
    {
        try
        {
            using var handler = new HttpClientHandler { AllowAutoRedirect = true };
            using var client = new HttpClient(handler)
            {
                Timeout = TimeSpan.FromSeconds(5)
            };
            client.DefaultRequestHeaders.UserAgent.ParseAdd("XboxStream/1.2.0");

            using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));
            using HttpResponseMessage response = await client.GetAsync(ScriptUrl, cts.Token);
            if (!response.IsSuccessStatusCode)
            {
                return null;
            }

            string content = await response.Content.ReadAsStringAsync(cts.Token);
            if (content.Contains("==UserScript==", StringComparison.Ordinal) ||
                content.Contains("Better xCloud", StringComparison.Ordinal))
            {
                return content;
            }

            return null;
        }
        catch
        {
            return null;
        }
    }

    private static string WrapUserscript(string script)
    {
        return $$"""
            (function() {
                try {
                    if (window !== window.top) return;
                    var href = window.location.href;
                    var isPlay = /^https:\/\/www\.xbox\.com\/[^/]+\/play(\/|\?|$)/i.test(href);
                    var isMsa = /^https:\/\/www\.xbox\.com\/[^/]+\/auth\/msa\?.*loggedIn/i.test(href);
                    var isExcluded = /^https:\/\/www\.xbox\.com\/[^/]+\/xbox-game-pass\/play-day-one/i.test(href);
                    if ((!isPlay && !isMsa) || isExcluded) return;
                    if (window.__xboxStreamBxLoaded) return;
                    window.__xboxStreamBxLoaded = true;
                } catch (e) {
                    return;
                }
            {{script}}
            })();
            """;
    }
}
