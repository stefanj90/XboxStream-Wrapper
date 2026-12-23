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

        string startUrl = args.Length > 0 && Uri.TryCreate(args[0], UriKind.Absolute, out _)
            ? args[0]
            : DefaultUrl;

        Application.Run(new MainForm(startUrl));
    }
}
