using D2ViewerEditor.Application.Features.Documents.Commands.SaveDocument;
using D2ViewerEditor.Domain.Common;
using D2ViewerEditor.Domain.Interfaces;
using MediatR;
using Microsoft.Extensions.Logging;

namespace D2ViewerEditor.Application.Features.Documents.Commands.GeneratePdfPreview;

/// <summary>
/// Dwa kroki, świadomie rozdzielone:
///  1. stan edytora → plik DOCX — delegowane do <see cref="SaveDocumentCommand"/>, żeby podgląd
///     powstawał z DOKŁADNIE tych samych bajtów co zapis/pobranie (jedno źródło prawdy dla
///     pass-through pakietu, nazwy pliku i fallbacku do pełnej regeneracji),
///  2. plik DOCX → plik PDF — oddane <see cref="IDocxToPdfConversionService"/>, czyli klientowi
///     zewnętrznej usługi konwertującej (na razie atrapa).
/// </summary>
public class GeneratePdfPreviewCommandHandler
    : IRequestHandler<GeneratePdfPreviewCommand, Result<GeneratePdfPreviewResult>>
{
    private readonly IMediator _mediator;
    private readonly IDocxToPdfConversionService _pdfConverter;
    private readonly ILogger<GeneratePdfPreviewCommandHandler>? _logger;

    public GeneratePdfPreviewCommandHandler(
        IMediator mediator,
        IDocxToPdfConversionService pdfConverter,
        ILogger<GeneratePdfPreviewCommandHandler>? logger = null)
    {
        _mediator = mediator;
        _pdfConverter = pdfConverter;
        _logger = logger;
    }

    public async Task<Result<GeneratePdfPreviewResult>> Handle(
        GeneratePdfPreviewCommand request,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Html))
            return Result<GeneratePdfPreviewResult>.Failure("HTML edytora nie może być pusty.");

        var docxResult = await _mediator.Send(
            new SaveDocumentCommand(
                request.Html,
                request.OriginalFileName,
                request.Metadata,
                request.Header,
                request.Footer,
                request.Margins,
                request.PageSize,
                request.SectionHeadersFooters,
                request.Footnotes,
                request.Endnotes,
                request.MasterId,
                request.FootnoteNumberFormat,
                request.EndnoteNumberFormat),
            cancellationToken);

        if (!docxResult.IsSuccess || docxResult.Value == null)
            return Result<GeneratePdfPreviewResult>.Failure(
                docxResult.Error ?? "Nie udało się złożyć dokumentu DOCX do konwersji.");

        try
        {
            var pdf = await _pdfConverter.ConvertAsync(
                docxResult.Value.DocxBytes, docxResult.Value.FileName, cancellationToken);

            return Result<GeneratePdfPreviewResult>.Success(
                new GeneratePdfPreviewResult(pdf.PdfBytes, pdf.FileName));
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            // Awaria usługi konwertującej nie może wyglądać jak awaria edytora — to podgląd,
            // nie zapis. Logujemy przyczynę, użytkownik dostaje 400 z czytelnym komunikatem.
            _logger?.LogError(ex, "Konwersja DOCX→PDF nie powiodła się dla pliku {FileName}.",
                docxResult.Value.FileName);
            return Result<GeneratePdfPreviewResult>.Failure(
                "Usługa konwersji do PDF jest niedostępna. Spróbuj ponownie później.");
        }
    }
}
