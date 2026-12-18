using System.Security.Cryptography;
using System.Text;
using Tajer.Sample.Domain;

namespace Tajer.Sample.Data;

/// <summary>
/// Builds the fictional demo catalog. Deterministic: the same anchor date always yields the same stores, ids,
/// prices, stock and ratings, so screenshots and tests are repeatable. Images are local SVGs in frontend/public/products.
/// </summary>
public static class CatalogSeed
{
    public const string MainStore = "nakhla";
    public const string OtherStore = "oud-house";
    public const int ImageTones = 3;

    public sealed record SeedData(IReadOnlyList<Store> Stores, IReadOnlyList<Category> Categories, IReadOnlyList<Product> Products);

    private sealed record Item(string Slug, string Name, string Description, string Motif, decimal Price);
    private sealed record Section(string Slug, string Name, Item[] Items);

    private static readonly Section[] Nakhla =
    [
        new("dates", "التمور", [
            new("sukkari-mufattal", "تمر سكري مفتّل", "سكري القصيم المفتّل، طري وحلاوته معتدلة", "dates", 65),
            new("khalas-ahsa", "تمر خلاص الأحساء", "خلاص فاخر من نخيل الأحساء، علبة 1 كجم", "dates-box", 58),
            new("ajwa-madinah", "تمر عجوة المدينة", "عجوة مختارة بحبّات متوسطة الحجم", "dates", 95),
            new("segai", "تمر صقعي", "صقعي بلونين ومذاق مقرمش خفيف", "dates-branch", 52),
            new("medjool-royal", "تمر مجدول ملكي", "حبّات كبيرة جدًا، مناسب للضيافة والهدايا", "dates-box", 129),
            new("barhi-fresh", "رطب برحي طازج", "برحي موسمي طازج، 900 جم", "dates-branch", 38),
            new("khudri", "تمر خضري", "تمر يومي اقتصادي بقوام متماسك", "dates", 29),
            new("safawi", "تمر صفاوي", "صفاوي داكن بنكهة غنية، 1 كجم", "dates", 47),
        ]),
        new("coffee", "القهوة", [
            new("saudi-blonde", "قهوة سعودية شقراء بالهيل", "تحميص فاتح مع هيل مطحون جاهزة للتحضير", "coffee-bag", 45),
            new("khawlani", "قهوة خولاني مختصة", "بن خولاني بتحميص متوسط، 250 جم", "beans", 89),
            new("yirgacheffe", "قهوة إثيوبية يرغاتشيفي", "حبوب مختصة بنكهات زهرية وحمضية لطيفة", "beans", 72),
            new("colombia-huila", "قهوة كولومبية هويلا", "حبوب متوازنة بنكهة الكراميل والشوكولاتة", "coffee-bag", 68),
            new("arabic-medium", "قهوة عربية تحميص وسط", "خلطة البيت اليومية، 500 جم", "coffee-bag", 39),
            new("turkish-cardamom", "قهوة تركية بالهيل", "مطحونة ناعمة جدًا للتحضير بالركوة", "finjan", 34),
            new("cold-brew", "قهوة باردة جاهزة", "كولد برو مركّز، عبوة لتر", "thermos", 42),
            new("espresso-blend", "خلطة إسبريسو داكنة", "تحميص داكن لقهوة الحليب، 1 كجم", "beans", 115),
        ]),
        new("nuts-sweets", "مكسرات وحلويات", [
            new("roasted-almonds", "لوز محمص بالملح", "لوز كامل محمص بالفرن، 500 جم", "nuts", 49),
            new("honey-cashew", "كاجو بالعسل", "كاجو مقرمش مغطى بطبقة عسل خفيفة", "nuts", 55),
            new("pistachio", "فستق حلبي", "فستق محمص بقشره، 500 جم", "nuts", 79),
            new("date-maamoul", "معمول بالتمر", "معمول طازج محشو بعجينة التمر، 24 حبة", "sweets", 46),
            new("stuffed-dates", "تمر محشي باللوز", "سكري محشو بلوز محمص، علبة هدية", "dates-box", 85),
            new("mixed-nuts", "مكسرات مشكّلة فاخرة", "لوز وكاجو وبندق وفستق، 1 كجم", "nuts", 110),
            new("caramel-peanuts", "فول سوداني بالكراميل", "سناك مقرمش مع القهوة، 300 جم", "nuts", 19),
            new("tahini-halwa", "حلاوة طحينية بالفستق", "حلاوة طحينية ناعمة، 450 جم", "sweets", 27),
        ]),
        new("spices", "بهارات القهوة", [
            new("green-cardamom", "هيل حب أخضر", "هيل كبير الحبة، 250 جم", "cardamom", 62),
            new("saffron", "زعفران أصلي", "شعيرات زعفران حمراء، 4 جم", "saffron", 48),
            new("cloves", "قرنفل كامل", "قرنفل عطري لقهوة الضيافة، 100 جم", "spice-jar", 18),
            new("ground-ginger", "زنجبيل مطحون", "زنجبيل ناعم للقهوة والشاي، 150 جم", "spice-jar", 15),
            new("coffee-spice-mix", "خلطة بهارات القهوة", "هيل وقرنفل وزعفران بنسب متوازنة", "spice-jar", 35),
            new("rose-water", "ماء ورد طائفي", "ماء ورد مقطّر لنكهة القهوة، 250 مل", "spice-jar", 24),
            new("ground-cardamom", "هيل مطحون طازج", "يُطحن عند الطلب، 100 جم", "cardamom", 39),
            new("saffron-gift", "زعفران فاخر علبة هدية", "زعفران مختار في علبة خشبية، 10 جم", "saffron", 135),
        ]),
        new("tools", "أدوات القهوة", [
            new("copper-dallah", "دلّة نحاسية مزخرفة", "دلّة تقديم نحاسية سعة لتر", "dallah", 189),
            new("steel-thermos", "ترمس قهوة ستيل", "يحفظ الحرارة 12 ساعة، سعة 1 لتر", "thermos", 95),
            new("finjan-set", "طقم فناجين 12 قطعة", "فناجين خزفية بنقشة ذهبية", "finjan", 75),
            new("hand-grinder", "مطحنة قهوة يدوية", "شفرات سيراميك وضبط درجة الطحن", "grinder", 145),
            new("v60-dripper", "قمع تقطير V60", "قمع سيراميك مع 40 فلتر", "dripper", 85),
            new("coffee-scale", "ميزان قهوة بمؤقت", "دقة 0.1 جم مع مؤقت للتقطير", "grinder", 120),
            new("serving-tray", "صينية تقديم خشبية", "صينية خشب جوز تتسع للدلّة و6 فناجين", "finjan", 98),
            new("travel-dallah", "دلّة رحلات ستيل", "دلّة خفيفة للبر والرحلات", "dallah", 65),
        ]),
    ];

    private static readonly Section[] OudHouse =
    [
        new("oud", "عود وبخور", [
            new("cambodi-oud", "عود كمبودي فاخر", "قطع عود طبيعية، 12 جم", "mabkhara", 320),
            new("muattar-bakhoor", "بخور معطّر بالعود", "معمول بخور منزلي، 50 جم", "mabkhara", 45),
            new("rechargeable-mabkhara", "مبخرة محمولة بالشحن", "مبخرة صغيرة للسيارة والمكتب", "mabkhara", 110),
        ]),
        new("perfumes", "عطور", [
            new("oud-perfume", "عطر دهن العود", "دهن عود مركّز، 3 مل", "perfume", 260),
            new("musk-tahara", "مسك الطهارة", "مسك أبيض ناعم، 10 مل", "perfume", 35),
            new("rose-oud", "عطر ورد وعود", "عطر شرقي بالورد الطائفي، 100 مل", "perfume", 175),
        ]),
    ];

    public static SeedData Generate(DateTimeOffset anchor)
    {
        var stores = new List<Store>();
        var categories = new List<Category>();
        var products = new List<Product>();
        Build(new Store { Id = IdFor("store", MainStore), Slug = MainStore, Name = "متجر نخلة للتمور والقهوة", Tagline = "تمور القصيم والأحساء، قهوة مختصة، وكل ما تحتاجه لضيافة سعودية أصيلة" },
            Nakhla, seed: 20261217);
        Build(new Store { Id = IdFor("store", OtherStore), Slug = OtherStore, Name = "دار العود للعطور", Tagline = "عود وبخور وعطور شرقية" },
            OudHouse, seed: 7);

        // A draft product: exists in the database but must never appear on the storefront.
        var main = stores[0];
        products.Add(new Product
        {
            Id = IdFor(MainStore, "draft-royal-sukkari"), StoreId = main.Id, CategoryId = categories[0].Id,
            Slug = "draft-royal-sukkari", Name = "تمر سكري ملكي (مسودة)", ShortDescription = "منتج غير منشور بعد",
            ImageUrl = "/products/dates-1.svg", Price = 99, Stock = 50, IsPublished = false, CreatedAt = anchor,
        });
        return new SeedData(stores, categories, products);

        void Build(Store store, Section[] sections, int seed)
        {
            var rng = new Random(seed); // seeded System.Random is stable across runs and platforms
            stores.Add(store);
            for (var s = 0; s < sections.Length; s++)
            {
                var sec = sections[s];
                var cat = new Category { Id = IdFor(store.Slug, "cat:" + sec.Slug), StoreId = store.Id, Slug = sec.Slug, Name = sec.Name, SortOrder = s + 1 };
                categories.Add(cat);
                for (var i = 0; i < sec.Items.Length; i++)
                {
                    var it = sec.Items[i];
                    var onSale = rng.NextDouble() < 0.35;
                    var off = 0.10m + rng.Next(0, 5) * 0.05m; // 10%–30%
                    var stockRoll = rng.NextDouble();
                    var ratingCount = rng.NextDouble() < 0.12 ? 0 : rng.Next(3, 420);
                    products.Add(new Product
                    {
                        Id = IdFor(store.Slug, it.Slug), StoreId = store.Id, CategoryId = cat.Id,
                        Slug = it.Slug, Name = it.Name, ShortDescription = it.Description,
                        ImageUrl = $"/products/{it.Motif}-{(i + s) % ImageTones + 1}.svg",
                        Price = it.Price,
                        CompareAtPrice = onSale ? Math.Ceiling(it.Price / (1 - off) / 5) * 5 : null,
                        Stock = stockRoll < 0.15 ? 0 : stockRoll < 0.30 ? rng.Next(1, 6) : rng.Next(6, 240),
                        SoldCount = (int)Math.Round(Math.Pow(rng.NextDouble(), 2) * 1500),
                        RatingCount = ratingCount,
                        RatingAverage = ratingCount == 0 ? 0 : Math.Round(3.6m + (decimal)rng.NextDouble() * 1.4m, 1),
                        CreatedAt = anchor.AddDays(-rng.Next(0, 120)).AddHours(-rng.Next(0, 24)),
                    });
                }
            }
        }
    }

    /// <summary>Stable ids derived from names, so a product keeps its id across restarts and databases.</summary>
    public static Guid IdFor(string scope, string key) => new(MD5.HashData(Encoding.UTF8.GetBytes($"{scope}/{key}")));
}
