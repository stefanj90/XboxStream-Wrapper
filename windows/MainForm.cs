using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace XboxStream;

public sealed class MainForm : Form
{
    private readonly string _startUrl;
    private readonly string[] _args;
    private WebView2? _webView;

    public MainForm(string startUrl, string[] args)
    {
        _startUrl = startUrl;
        _args = args;

        Text = "Xbox Cloud Gaming";
        BackColor = Color.FromArgb(16, 16, 16);
        FormBorderStyle = FormBorderStyle.None;
        StartPosition = FormStartPosition.Manual;
        Bounds = Screen.PrimaryScreen?.Bounds ?? new Rectangle(0, 0, 1280, 800);
        WindowState = FormWindowState.Maximized;
        ShowInTaskbar = true;
        KeyPreview = true;

        _webView = new WebView2
        {
            Dock = DockStyle.Fill,
            DefaultBackgroundColor = Color.FromArgb(16, 16, 16)
        };
        _webView.KeyDown += OnKeyDownExitCheck;
        Controls.Add(_webView);

        KeyDown += OnKeyDownExitCheck;
        Load += OnFormLoad;
    }

    private async void OnFormLoad(object? sender, EventArgs e)
    {
        if (_webView is null)
        {
            return;
        }

        try
        {
            string exeDir = Path.GetDirectoryName(Environment.ProcessPath)
                ?? AppContext.BaseDirectory;
            string userDataFolder = Path.Combine(exeDir, "data");
            Directory.CreateDirectory(userDataFolder);

            var options = new CoreWebView2EnvironmentOptions(
                "--autoplay-policy=no-user-gesture-required --enable-gpu-rasterization --ignore-gpu-blocklist --enable-accelerated-video-decode");

            CoreWebView2Environment environment = await CoreWebView2Environment.CreateAsync(
                browserExecutableFolder: null,
                userDataFolder: userDataFolder,
                options: options);

            await _webView.EnsureCoreWebView2Async(environment);

            CoreWebView2 core = _webView.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            core.Settings.IsSwipeNavigationEnabled = false;
            core.Settings.IsBuiltInErrorPageEnabled = true;

            if (BetterXcloudLoader.IsEnabled(_args, exeDir, userDataFolder))
            {
                string? betterXcloudScript = await BetterXcloudLoader.LoadWrappedScriptAsync(userDataFolder);
                if (!string.IsNullOrWhiteSpace(betterXcloudScript))
                {
                    await core.AddScriptToExecuteOnDocumentCreatedAsync(betterXcloudScript);
                }
            }

            core.NewWindowRequested += (_, args) =>
            {
                if (!string.IsNullOrWhiteSpace(args.Uri))
                {
                    args.Handled = true;
                    core.Navigate(args.Uri);
                }
            };

            core.NavigationCompleted += (_, _) =>
            {
                _webView?.Focus();
            };

            core.Navigate(_startUrl);
            _webView.Focus();
        }
        catch (WebView2RuntimeNotFoundException)
        {
            MessageBox.Show(
                "Microsoft Edge WebView2 Runtime wurde nicht gefunden. Bitte installiere die WebView2 Runtime.",
                "XboxStream",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
            Close();
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                $"Fehler beim Initialisieren von WebView2:\n{ex.Message}",
                "XboxStream",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);
            Close();
        }
    }

    private void OnKeyDownExitCheck(object? sender, KeyEventArgs e)
    {
        if (e.Alt && e.KeyCode == Keys.F4)
        {
            e.Handled = true;
            Close();
        }
    }

    protected override void OnFormClosed(FormClosedEventArgs e)
    {
        try
        {
            if (_webView is not null)
            {
                Controls.Remove(_webView);
                _webView.Dispose();
                _webView = null;
            }
        }
        catch
        {
            // Ignore cleanup exceptions during shutdown
        }

        base.OnFormClosed(e);
        Application.Exit();
        Environment.Exit(0);
    }
}
