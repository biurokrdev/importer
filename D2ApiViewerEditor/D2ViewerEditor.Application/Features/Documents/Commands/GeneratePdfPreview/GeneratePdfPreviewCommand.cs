using D2ViewerEditor.Domain.Common;
using D2ViewerEditor.Domain.Models;
using MediatR;

namespace D2ViewerEditor.Application.Features.Documents.Commands.GeneratePdfPreview;

/// <summary>
/// „Generuj PDF" — podgląd BIEŻĄCEGO stanu edytora w formacie PDF (nie oryginału v1 i nie
/// ostatnio zapisanej wersji v2). Pola są tym samym stanem edytora, co przy zapisie
/// (<see cref="SaveDocument.SaveDocumentCommand"/>) — najpierw składamy z niego plik DOCX,
/// potem oddajemy ten plik zewnętrznej usłudze konwertującej DOCX→PDF.
///
/// Operacja jest czysto odczytowa: nie nadpisuje wersji edytowalnej ani niczego nie utrwala.
/// </summary>
public record GeneratePdfPreviewCommand(
    string Html,
    string? OriginalFileName,
    DocumentMetadata? Metadata,
    HeaderFooterContent? Header,
    HeaderFooterContent? Footer,
    PageMargins? Margins = null,
    PageSize? PageSize = null,
    List<SectionHeaderFooter>? SectionHeadersFooters = null,
    List<Footnote>? Footnotes = null,
    List<Endnote>? Endnotes = null,
    // Jak w zapisie: gdy podane, DOCX powstaje przez pass-through oryginalnego pakietu
    // (style/motyw/numeracja), więc podgląd PDF jest bliższy temu, co zobaczy Word.
    Guid? MasterId = null,
    string? FootnoteNumberFormat = null,
    string? EndnoteNumberFormat = null
) : IRequest<Result<GeneratePdfPreviewResult>>;

/// <summary>Wynik: bajty PDF + nazwa pliku (z rozszerzeniem <c>.pdf</c>).</summary>
public record GeneratePdfPreviewResult(byte[] PdfBytes, string FileName);
