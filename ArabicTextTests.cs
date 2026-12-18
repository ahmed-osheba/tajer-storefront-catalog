using Tajer.Sample.Common;

namespace Tajer.Sample.Tests;

public class ArabicTextTests
{
    [Theory]
    [InlineData("أحمد", "احمد")]
    [InlineData("إثيوبية", "اثيوبيه")]
    [InlineData("آلة", "اله")]
    [InlineData("قهوة", "قهوه")]
    [InlineData("حلوى", "حلوي")]
    public void Folds_alef_forms_ta_marbuta_and_alef_maqsura(string input, string expected) =>
        Assert.Equal(expected, ArabicText.Normalize(input));

    [Fact]
    public void Removes_tashkeel_and_tatweel() =>
        Assert.Equal("دله نحاسيه", ArabicText.Normalize("دَلّـــة نُحاسِيّة"));

    [Fact]
    public void Lowercases_latin_converts_arabic_digits_and_collapses_spaces() =>
        Assert.Equal("قمع v60 250 جم", ArabicText.Normalize("  قمع   V60،  ٢٥٠ جم "));

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Empty_input_gives_empty_string(string? input) => Assert.Equal("", ArabicText.Normalize(input));

    [Fact]
    public void Tokens_are_normalized_distinct_and_capped()
    {
        Assert.Equal(["تمر", "سكري"], ArabicText.Tokens("تمر  سكري تمر"));
        Assert.Equal(6, ArabicText.Tokens("a b c d e f g h").Count);
    }

    [Fact]
    public void Different_spellings_of_the_same_word_meet_in_the_middle() =>
        Assert.Equal(ArabicText.Normalize("القهوة الإثيوبية"), ArabicText.Normalize("القهوه الاثيوبيه"));
}
