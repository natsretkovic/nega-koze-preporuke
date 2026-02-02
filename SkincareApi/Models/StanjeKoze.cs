using Newtonsoft.Json;

namespace SkincareApi
{
    public class StanjeKoze
    {
        [JsonProperty("naziv")]
        public required string Naziv{get; set;}
    }
}