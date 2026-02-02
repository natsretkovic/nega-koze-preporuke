using Newtonsoft.Json;

namespace SkincareApi
{
    public class Proizvod
    {
        [JsonProperty("id")]
        public string? Id {get; set;}
        [JsonProperty("naziv")]
        public string? Naziv { get; set; }

        [JsonProperty("brend")]
        public string? Brend { get; set; }

        [JsonProperty("tip")]
        public string? Tip { get; set; }

        public List<Sastojak>? Sastojci {get; set;} = new List<Sastojak>();

    }
}