using Newtonsoft.Json;

namespace SkincareApi
{
    public class Sastojak
    {
        [JsonProperty("naziv")]
        public string? Naziv{get;set;}

        [JsonProperty("tip")]
        public string? Tip{get;set;}

        public TipKoze? ZaTipKoze{get;set;}
        public StanjeKoze? ZaStanjeKoze{get;set;}
    }
}