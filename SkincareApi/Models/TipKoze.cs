using Newtonsoft.Json;

namespace SkincareApi
{
    public class TipKoze
    {
        [JsonProperty("naziv")]
        public required string Naziv{get;set;}
    }
}