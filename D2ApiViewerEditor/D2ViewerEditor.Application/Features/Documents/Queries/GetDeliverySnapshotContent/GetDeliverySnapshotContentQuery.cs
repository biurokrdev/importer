using D2ViewerEditor.Domain.Common;
using MediatR;

namespace D2ViewerEditor.Application.Features.Documents.Queries.GetDeliverySnapshotContent;

/// <summary>
/// Query pobierania DOKŁADNIE tych bajtów, które zostały (lub zostaną) wysłane pod adres odbiorcy
/// (returnUrl) w ramach zadania wysyłki — niezmienny snapshot <c>deliveries/{deliveryId}</c>
/// zamrożony w chwili „Zakończ" (BR-012), a nie bieżąca wersja edytowalna v2 (ta mogła się
/// zmienić po zakończeniu). Panel admina: „Pliki do wysłania" → „Pobierz plik".
/// </summary>
public record GetDeliverySnapshotContentQuery(Guid DeliveryId) : IRequest<Result<DeliverySnapshotContentDto>>;

/// <summary>
/// Zawartość snapshotu wysyłki. <see cref="Sha256"/> = skrót zapisany na zadaniu i potwierdzony
/// na pobranych bajtach (spójność pliku w magazynie z tym, co zapisano przy „Zakończ").
/// </summary>
public record DeliverySnapshotContentDto(
    string FileName,
    string MimeType,
    byte[] Content,
    string Sha256
);
