using System.Text;

namespace Tajer.Sample.Common;

/// <summary>
/// Folds the spelling variations shoppers type into one form, so «قهوة» finds «قهوه» and «اللوز» finds «اللّوز».
/// The same function runs on stored product text (on save) and on the search term (per request).
/// </summary>
public static class ArabicText
{
    public static string Normalize(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return "";
        var sb = new StringBuilder(text.Length);
        var lastWasSpace = true; // trims leading spaces and collapses runs
        foreach (var raw in text)
        {
            var c = raw switch
            {
                'أ' or 'إ' or 'آ' or 'ٱ' => 'ا',
                'ة' => 'ه',
                'ى' => 'ي',
                >= '٠' and <= '٩' => (char)('0' + (raw - '٠')), // Arabic-Indic digits → 0-9
                _ => char.ToLowerInvariant(raw),
            };
            if (IsDiacritic(c) || c == 'ـ') continue; // tashkeel and tatweel carry no meaning for search
            if (char.IsWhiteSpace(c) || char.IsPunctuation(c))
            {
                if (!lastWasSpace) sb.Append(' ');
                lastWasSpace = true;
                continue;
            }
            sb.Append(c);
            lastWasSpace = false;
        }
        return sb.ToString().TrimEnd();
    }

    /// <summary>Splits a normalized search into distinct words; every word must match (AND).</summary>
    public static IReadOnlyList<string> Tokens(string? search) =>
        Normalize(search).Split(' ', StringSplitOptions.RemoveEmptyEntries).Distinct().Take(6).ToList();

    private static bool IsDiacritic(char c) => c is >= '\u064B' and <= '\u065F' or '\u0670';
}
