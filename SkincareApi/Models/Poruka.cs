namespace SkincareApi.Models
{
    public class Poruka
    {
        public string? Sadrzaj { get; set; }
        public string? PosiljalacId { get; set; }
        public string? PrimalacId { get; set; }
        public DateTime Vreme { get; set; } = DateTime.UtcNow;

    }
}