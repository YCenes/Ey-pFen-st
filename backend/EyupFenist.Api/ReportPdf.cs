using EyupFenist.Application;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace EyupFenist.Api;

public static class ReportPdf
{
    public static byte[] Create(ReportView report) => Build(report).GeneratePdf();

    static IDocument Build(ReportView report)
    {
        var culture = System.Globalization.CultureInfo.GetCultureInfo("tr-TR");
        var month = new DateTime(report.Year, report.Month, 1).ToString("MMMM yyyy", culture);
        var generatedLocal = TimeZoneInfo.ConvertTime(report.GeneratedAt, TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul"));
        return Document.Create(doc => doc.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(38);
            page.DefaultTextStyle(x => x.FontFamily("Lato").FontSize(10).FontColor("#26332e"));
            page.Header().Column(col =>
            {
                col.Item().Text("EYÜP YASİN BOL  /  FEN BİLİMLERİ").FontSize(9).Bold().FontColor("#8a712c");
                col.Item().PaddingTop(8).Text("Aylık gelişim raporu").FontSize(24).Bold();
                col.Item().Text($"{report.StudentName}  •  {report.Grade}. sınıf  •  {month}").FontSize(12);
                col.Item().PaddingTop(8).LineHorizontal(1).LineColor("#e6dfd2");
            });
            page.Content().PaddingTop(18).Column(col =>
            {
                col.Spacing(14);
                col.Item().Background("#faf7ef").Padding(16).Column(card =>
                {
                    card.Item().Text("Bu ayın özeti").Bold().FontSize(14);
                    card.Item().PaddingTop(6).Text(report.Summary);
                    card.Item().PaddingTop(8).Row(row =>
                    {
                        Stat(row, "DOĞRU", report.Correct.ToString(), "#e4f1dd");
                        Stat(row, "YANLIŞ", report.Wrong.ToString(), "#f9e7df");
                        Stat(row, "BOŞ", report.Blank.ToString(), "#f0ede5");
                    });
                });
                col.Item().Text("Testler ve ilerleme").Bold().FontSize(15);
                if (report.Assignments.Count == 0) col.Item().Text("Bu ay atanmış test bulunmuyor.");
                foreach (var test in report.Assignments)
                {
                    var total = test.Correct + test.Wrong + test.Blank;
                    var rate = total == 0 ? 0 : (int)Math.Round(100.0 * test.Correct / total);
                    col.Item().BorderBottom(1).BorderColor("#e8e2d7").PaddingBottom(7).Column(cell =>
                    {
                        cell.Item().Row(row =>
                        {
                            row.RelativeItem().Column(x =>
                            {
                                x.Item().Text(test.TestName).Bold();
                                var assignedLocal = TimeZoneInfo.ConvertTime(test.AssignedAt, TimeZoneInfo.FindSystemTimeZoneById("Europe/Istanbul"));
                                x.Item().Text($"Atanma: {assignedLocal.ToString("dd.MM.yyyy", culture)}").FontSize(8).FontColor("#68736d");
                            });
                            row.ConstantItem(130).AlignRight().Text(test.CompletedAt is null ? "Bekliyor" : $"%{rate} başarı  ·  {test.Correct}D {test.Wrong}Y {test.Blank}B")
                                .FontColor(test.CompletedAt is null ? "#9a7225" : "#28583c");
                        });
                        if (test.CompletedAt is not null)
                            cell.Item().PaddingTop(5).Row(bar =>
                            {
                                if (rate > 0) bar.RelativeItem(rate).Height(5).Background("#7eab7f");
                                if (rate < 100) bar.RelativeItem(100 - rate).Height(5).Background("#e8eee6");
                            });
                    });
                }
                col.Item().PaddingTop(5).Text("Konu bazlı sonuçlar").Bold().FontSize(15);
                if (report.Topics.Count == 0) col.Item().Text("Henüz değerlendirilmiş konu bulunmuyor.");
                foreach (var topic in report.Topics)
                {
                    col.Item().Row(row =>
                    {
                        row.RelativeItem().Text($"{topic.Grade}. sınıf · {topic.Unit} / {topic.Topic}");
                        row.ConstantItem(100).AlignRight().Text($"{topic.Correct}D  {topic.Wrong}Y  {topic.Blank}B");
                    });
                }
                col.Item().PaddingTop(8).Text("Öğretmen değerlendirmesi").Bold().FontSize(15);
                col.Item().Text(string.IsNullOrWhiteSpace(report.Evaluation) ? "Değerlendirme eklenmedi." : report.Evaluation);
                col.Item().PaddingTop(4).Text("Sonraki hedefler").Bold().FontSize(15);
                col.Item().Text(string.IsNullOrWhiteSpace(report.Goals) ? "Hedef eklenmedi." : report.Goals);
            });
            page.Footer().Row(row =>
            {
                row.RelativeItem().Text($"Rapor tarihi: {generatedLocal:dd.MM.yyyy HH:mm}").FontSize(8).FontColor("#68736d");
                row.ConstantItem(80).AlignRight().Text(t => { t.Span("Sayfa "); t.CurrentPageNumber(); });
            });
        }));
    }

    static void Stat(RowDescriptor row, string label, string number, string background)
    {
        row.RelativeItem().PaddingRight(7).Background(background).Padding(10).Column(col =>
        {
            col.Item().Text(label).FontSize(8).Bold();
            col.Item().Text(number).FontSize(19).Bold();
        });
    }
}
