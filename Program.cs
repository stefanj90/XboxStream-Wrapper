using System;
using System.Windows.Forms;

namespace XboxStream;

internal static class Program
{
    private const string DefaultUrl = "https://www.xbox.com/de-de/play";

    [STAThread]
    private static void Main(string[] args)
    {
        ApplicationConfiguration.Initialize();

        string startUrl = DefaultUrl;
        foreach (string arg in args)
        {
            if (string.IsNullOrWhiteSpace(arg) || arg.StartsWith('-'))
            {
                continue;
            }

            if (Uri.TryCreate(arg, UriKind.Absolute, out Uri? uri) &&
                (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
            {
                startUrl = uri.ToString();
                break;
            }
        }

        Application.Run(new MainForm(startUrl, args));
    }
}
