using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using SkincareApi.Models;
using StackExchange.Redis;
using Microsoft.AspNetCore.Cors;

namespace SkincareApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [EnableCors("AllowAll")]
    public class GeoSearchController : ControllerBase
    {
        private readonly IDatabase _redis;

        public GeoSearchController(IConnectionMultiplexer redis)
        {
            this._redis = redis.GetDatabase();
        }
        [HttpGet("apoteke/{proizvodId}")]
        public async Task<IActionResult> PrikaziApotekeUBlizini(string proizvodId, [FromQuery] double lat, [FromQuery] double lon)
        {
            string key = "apoteke:lokacije";

            if (!await _redis.KeyExistsAsync(key))
            {
                return Ok(new List<object>());
            }

            var radijus = 5;
            var jedinica = GeoUnit.Kilometers;
            var rezultati = await _redis.GeoRadiusAsync(
                key,
                lon,
                lat,
                radijus,
                jedinica,
                -1,
                Order.Ascending,
                GeoRadiusOptions.WithDistance
            );
            if (rezultati == null)
            {
                return Ok(new List<object>());
            }

            var batch = _redis.CreateBatch();
            var provereTaskovi = rezultati.Select(r => new
            {
                Rezultat = r,
                Provera = batch.SetContainsAsync($"apoteka:{r.Member}:proizvodi", proizvodId)
            }).ToList();

            batch.Execute();

            await Task.WhenAll(provereTaskovi.Select(x => x.Provera));

            var konacnaLista = provereTaskovi
                .Where(x => x.Provera.Result)
                .Select(x => new
                {
                    Naziv = x.Rezultat.Member.ToString(),
                    Udaljenost = Math.Round(x.Rezultat.Distance ?? 0, 2),
                    Jedinica = "km"
                })
                .ToList();

            return Ok(konacnaLista);
        }
    }

}