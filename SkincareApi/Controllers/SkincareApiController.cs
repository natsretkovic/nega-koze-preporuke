using Microsoft.AspNetCore.Mvc;
using SkincareApi.Services;
using Neo4jClient;
using StackExchange.Redis;

namespace SkincareApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SkincareApiController : ControllerBase
    {
        private readonly Neo4jService _service;
        private readonly IDatabase _redis;
        public SkincareApiController(Neo4jService service, IConnectionMultiplexer redis)
        {
            this._service = service;
            this._redis = redis.GetDatabase();

        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Proizvod>> GetProizvod(string id, [FromQuery] string userId)
        {
            var client = await _service.GetClientAsync();
            var rezultati = await client.Cypher
                .Match("(p:Proizvod {id: $id})")
                .WithParam("id", id)
                .OptionalMatch("(p)-[:SADRZI]->(s:Sastojak)")
                .Return((p, s) => new
                {
                    Proizvod = p.As<Proizvod>(),
                    Sastojci = s.CollectAs<Sastojak>()
                })
                .ResultsAsync;

            var proizvod = rezultati.FirstOrDefault();

            if (proizvod == null)
            {
                return NotFound($"Proizvod sa id-jem: {id} nije pronadjen");
            }

            if (!string.IsNullOrEmpty(userId) && userId != "gost")
            {
                var batch = _redis.CreateBatch();
                string key = $"nedavnoPogledano:{userId}";
                _ = batch.SortedSetIncrementAsync("trending_proizvodi", id, 1);
                _ = batch.ListRemoveAsync(key, id);
                _ = batch.ListLeftPushAsync(key, id);
                _ = batch.ListTrimAsync(key, 0, 4);

                batch.Execute();
            }

            return Ok(proizvod);

        }

        [HttpGet("search")]
        public async Task<ActionResult<List<Proizvod>>> SearchProizvodi([FromQuery] string searchRezultat)
        {
            if (string.IsNullOrEmpty(searchRezultat))
            {
                return NotFound("Parametar ne moze biti prazan");
            }
            string rez = "(?i).*" + searchRezultat + ".*";
            var client = await _service.GetClientAsync();
            var proizvodi = await client.Cypher
            .Match("(p:Proizvod)")
            .Where("p.naziv =~ $searchRezultat OR p.tip =~ $searchRezultat OR p.brend =~ $searchRezultat")
            .WithParam("searchRezultat", rez)
            .Return(p => p.As<Proizvod>())
            .ResultsAsync;

            return Ok(proizvodi);

        }

        [HttpGet("searchPoSastojku")]
        public async Task<ActionResult<List<Proizvod>>> GetProizvodBySastojak([FromQuery] string sastojak)
        {
            if (string.IsNullOrEmpty(sastojak))
            {
                return NotFound("Parametar ne moze biti prazan");
            }

            var client = await _service.GetClientAsync();
            string pattern = "(?i).*" + sastojak + ".*";
            var proizvodi = await client.Cypher
            .Match("(p:Proizvod)-[:SADRZI]->(s:Sastojak)")
            .Where("s.naziv =~ $pattern")
            .WithParam("pattern", pattern)
            .Return(p => p.As<Proizvod>())
            .ResultsAsync;

            return Ok(proizvodi);
        }

        [HttpGet("dobriSastojci")]
        public async Task<ActionResult<List<Sastojak>>> GetDobreSastojkeZaTipKoze([FromQuery] string tipKoze)
        {
            if (string.IsNullOrEmpty(tipKoze))
            {
                return NotFound("Polje ne moze biti prazno");
            }
            var client = await _service.GetClientAsync();
            string tipKozeString = "(?i).*" + tipKoze + ".*";
            var sastojci = await client.Cypher
            .Match("(s:Sastojak)-[:DOBRO_ZA]->(tk:TipKoze)")
            .Where("tk.naziv =~ $tipKozeString")
            .WithParam("tipKozeString", tipKozeString)
            .Return(s => s.As<Sastojak>())
            .ResultsAsync;

            return Ok(sastojci);
        }
        [HttpGet("losiSastojci")]
        public async Task<ActionResult<List<Sastojak>>> GetLoseSastojkeZaTipKoze([FromQuery] string tipKoze)
        {
            if (string.IsNullOrEmpty(tipKoze))
            {
                return NotFound("Polje ne moze biti prazno");
            }
            var client = await _service.GetClientAsync();
            string tipKozeString = "(?i).*" + tipKoze + ".*";
            var sastojci = await client.Cypher
            .Match("(s:Sastojak)-[:LOSE_ZA]->(tk:TipKoze)")
            .Where("tk.naziv =~ $tipKozeString")
            .WithParam("tipKozeString", tipKozeString)
            .Return(s => s.As<Sastojak>())
            .ResultsAsync;

            return Ok(sastojci);
        }
        [HttpGet("preporukaProizvoda")]
        public async Task<ActionResult<List<Proizvod>>> GetPreporukuProizvoda([FromQuery] string tipKoze, [FromQuery] string stanjeKoze, [FromQuery] string? alergija)
        {
            if (string.IsNullOrEmpty(tipKoze) || string.IsNullOrEmpty(stanjeKoze))
            {
                return NotFound("Parametri moraju imati vrednost");
            }

            var client = await _service.GetClientAsync();
            tipKoze = "(?i).*" + tipKoze + ".*";
            stanjeKoze = "(?i).*" + stanjeKoze + ".*";
            alergija = !string.IsNullOrEmpty(alergija) ? "(?i).*" + alergija + ".*" : null;

            var proizvod = client.Cypher
            .Match("(p:Proizvod)-[:SADRZI]->(s:Sastojak)")
            .Match("(sk:StanjeKoze)<-[:RESAVA]-(s:Sastojak)-[:DOBRO_ZA]->(tk:TipKoze)")
            .Where("sk.naziv =~ $stanjeKoze AND tk.naziv =~ $tipKoze")
            .WithParam("tipKoze", tipKoze)
            .WithParam("stanjeKoze", stanjeKoze);
            if (!string.IsNullOrEmpty(alergija))
            {
                proizvod = proizvod
                    .WithParam("alergija", alergija)
                    .AndWhere("NOT EXISTS { (p)-[:SADRZI]->(a:Sastojak) WHERE a.naziv =~ $alergija }");
            }
            var rezultati = await proizvod
            .Return<Proizvod>("DISTINCT p")
            .ResultsAsync;
            return Ok(rezultati);
        }
        [HttpPatch("azuriraj-sastojke-proizvodu/{id}")]
        public async Task<IActionResult> AzurirajSastojkeProizvodu(string id, [FromBody] List<string> noviSastojci)
        {
            if (noviSastojci == null)
            {
                return NotFound("Ne moze lista biti prazna");
            }
            var client = await _service.GetClientAsync();
            await client.Cypher
                .Match("(p:Proizvod { id: $id })")
                .Unwind(noviSastojci, "imeSastojka")
                .Merge("(s:Sastojak { naziv: imeSastojka })")
                .Merge("(p)-[:SADRZI]->(s)")
                .WithParam("id", id)
                .ExecuteWithoutResultsAsync();

            return Ok(new { Poruka = "Novi sastojci su dodati" });
        }
        [HttpDelete("ocisti-nedavno-pogledano/{userId}")]
        public async Task<IActionResult> ObrisiNedavnoPogledano(string userId)
        {
            string key = $"nedavnoPogledano:{userId}";
            bool obrisi = await _redis.KeyDeleteAsync(key);
            if (obrisi)
            {
                return Ok(new { Poruka = "Obrisali ste" });
            }

            return Ok(new { Poruka = "Prazno je vec" });
        }
        [HttpPost("oceni-proizvod/korisnik/{userId}/proizvod/{proizvodId}")]
        public async Task<IActionResult> Oceni(string userId, string proizvodId, [FromQuery] string username, [FromBody] int ocena)
        {
            if (ocena < 1 || ocena > 5)
            {
                return BadRequest("Vrednost ocene mora biti u opsegu 1-5");
            }

            var client = await _service.GetClientAsync();
            await client.Cypher
                .Match("(p:Proizvod {id: $pId})")
                .Merge("(k:Korisnik {id: $uId})")
                .Set("k.username = $uName")
                .Merge("(k)-[r:OCENIO]->(p)")
                .Set("r.ocena = $ocena")
                .WithParams(new
                {
                    uId = userId,
                    pId = proizvodId,
                    uName = username,
                    ocena = ocena
                })
                .ExecuteWithoutResultsAsync();

            return Ok($"Korisnik {userId} je ocenio proizvod {proizvodId} ocenom {ocena}");
        }

        [HttpDelete("ukloni-ocenu/korisnik/{userId}/proizvod/{proizvodId}")]
        public async Task<IActionResult> UkloniOcenu(string userId, string proizvodId)
        {
            var client = await _service.GetClientAsync();

            await client.Cypher
                .Match("(k:Korisnik {id: $uId})-[r:OCENIO]->(p:Proizvod {id: $pId})")
                .WithParams(new { uId = userId, pId = proizvodId })
                .Delete("r")
                .ExecuteWithoutResultsAsync();

            return Ok($"Ocena je obrisana.");
        }
        [HttpGet("nedavno-pogledano/{userId}")]
        public async Task<ActionResult<List<Proizvod>>> GetNedavnoPogledano(string userId)
        {
            string key = $"nedavnoPogledano:{userId}";

            var redisIds = await _redis.ListRangeAsync(key, 0, -1);

            if (redisIds.Length == 0) return Ok(new List<Proizvod>());

            var ids = redisIds.Select(x => x.ToString()).ToList();
            var client = await _service.GetClientAsync();
            var proizvodi = await client.Cypher
                .Match("(p:Proizvod)")
                .Where("p.id IN $ids")
                .WithParam("ids", ids)
                .Return(p => p.As<Proizvod>())
                .ResultsAsync;

            var sortiraniRezultati = ids
                .Select(id => proizvodi.FirstOrDefault(p => p.Id == id))
                .Where(p => p != null)
                .ToList();

            return Ok(sortiraniRezultati);
        }
        [HttpGet("ocene-proizvoda/{proizvodId}")]
        public async Task<ActionResult<List<OcenaDto>>> GetOceneProizvoda(string proizvodId)
        {
            var client = await _service.GetClientAsync();

            var rezultati = await client.Cypher
                .Match("(k:Korisnik)-[r:OCENIO]->(p:Proizvod {id: $pId})")
                .WithParam("pId", proizvodId)
                .Return((k, r) => new OcenaDto
                {
                    KorisnikId = k.As<Korisnik>().Id,
                    Username = k.As<Korisnik>().Username,
                    Ocena = r.As<OcenaVeza>().Ocena
                })
                .ResultsAsync;

            return Ok(rezultati);
        }
        [HttpGet("trending")]
        public async Task<ActionResult<List<Proizvod>>> GetTrendingProizvodi()
        {
            var topIds = await _redis.SortedSetRangeByRankAsync("trending_proizvodi", 0, 9, Order.Descending);

            if (topIds.Length == 0)
            {
                return Ok(new List<Proizvod>());
            }

            var ids = topIds.Select(x => x.ToString()).ToList();

            var client = await _service.GetClientAsync();
            var rezultati = await client.Cypher
                .Match("(p:Proizvod)")
                .Where("p.id IN $ids")
                .WithParam("ids", ids)
                .Return(p => p.As<Proizvod>())
                .ResultsAsync;

            var sortiraniRezultati = ids
                .Select(id => rezultati.FirstOrDefault(p => p.Id == id))
                .Where(p => p != null)
                .ToList();

            return Ok(sortiraniRezultati);
        }
    }

}