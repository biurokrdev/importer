namespace D2ViewerEditor.Domain.Interfaces;

/// <summary>
/// Klient ZEWNĘTRZNEJ usługi konwertującej DOCX → PDF. Kontrakt jest plikowy: na wejściu
/// gotowy pakiet DOCX (bajty), na wyjściu plik PDF. Nic z modelu edytora (HTML, marginesy,
/// przypisy) tu nie wchodzi — złożenie stanu edytora w DOCX jest odpowiedzialnością warstwy
/// Application, a ta usługa widzi wyłącznie plik.
///
/// Implementacja produkcyjna ma być cienkim klientem HTTP (multipart POST do usługi
/// konwertującej). W repozytorium jest na razie ATRAPA — patrz
/// <c>MockDocxToPdfConversionService</c> w Infrastructure: nie wychodzi do sieci, składa
/// zastępczy PDF z tekstu dokumentu, żeby ścieżka „Generuj PDF" działała end-to-end.
/// </summary>
public interface IDocxToPdfConversionService
{
    /// <summary>
    /// Konwertuje plik DOCX na PDF.
    /// </summary>
    /// <param name="docxBytes">Bajty pakietu DOCX (plik wejściowy).</param>
    /// <param name="fileName">Nazwa pliku wejściowego — używana do nazwania wyniku.</param>
    /// <param name="cancellationToken">Token anulowania.</param>
    Task<DocxToPdfConversionResult> ConvertAsync(
        byte[] docxBytes,
        string fileName,
        CancellationToken cancellationToken = default);
}

/// <summary>Wynik konwersji: bajty PDF + nazwa pliku wynikowego (z rozszerzeniem <c>.pdf</c>).</summary>
public record DocxToPdfConversionResult(byte[] PdfBytes, string FileName);
