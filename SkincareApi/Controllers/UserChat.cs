using Microsoft.AspNetCore.SignalR;
using StackExchange.Redis;
public class UserChat : Hub
{
    private readonly IDatabase _redis;

    public UserChat(IConnectionMultiplexer redis)
    {
        _redis = redis.GetDatabase();
    }

    public async Task PrikljuciSe(string chatId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, chatId);
    }
    public async Task PosaljiPoruku(string chatId, string senderId, string receiverId, string text)
    {
        string porukaId = Guid.NewGuid().ToString();
        string chatKey = $"chat:{chatId}:index";
        string porukaKey = $"msg:{porukaId}";
        long timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

        var hashEntries = new HashEntry[] {
            new HashEntry("senderId", senderId),
            new HashEntry("text", text),
            new HashEntry("timestamp", timestamp)
        };

        await _redis.HashSetAsync(porukaKey, hashEntries);
        await _redis.SortedSetAddAsync(chatKey, porukaId, timestamp);

        long count = await _redis.SortedSetLengthAsync(chatKey);
        if (count > 30)
        {
            var zaBrisanje = await _redis.SortedSetRangeByRankAsync(chatKey, 0, count - 31);

            foreach (var id in zaBrisanje)
            {
                await _redis.KeyDeleteAsync($"msg:{id}");
            }

            await _redis.SortedSetRemoveRangeByRankAsync(chatKey, 0, count - 31);
        }
        await Clients.Group(chatId).SendAsync("PrimljenaPoruka", new
        {
            id = porukaId,
            senderId = senderId,
            text = text,
            time = timestamp
        });
        await _redis.SetAddAsync($"user:{senderId}:chats", chatId);
        await _redis.SetAddAsync($"user:{receiverId}:chats", chatId);
    }
    public async Task ObrisiPoruku(string chatId, string porId)
    {
        await _redis.SortedSetRemoveAsync($"chat:{chatId}:index", porId);
        await _redis.KeyDeleteAsync($"msg:{porId}");
        await Clients.Group(chatId).SendAsync("PorukaObrisana", porId);
    }

    public async Task EditujPoruku(string chatId, string porId, string novaPoruka)
    {
        string msgKey = $"msg:{porId}";

        if (await _redis.KeyExistsAsync(msgKey))
        {
            await _redis.HashSetAsync(msgKey, "text", novaPoruka);
            await Clients.Group(chatId).SendAsync("PorukaIspravljena", new { id = porId, text = novaPoruka });
        }
    }
    public async Task<List<object>> UcitajIstoriju(string chatId)
    {
        string chatKey = $"chat:{chatId}:index";

        var porukaIds = await _redis.SortedSetRangeByRankAsync(chatKey);

        var istorija = new List<object>();
        foreach (var id in porukaIds)
        {
            var entries = await _redis.HashGetAllAsync($"msg:{id}");
            if (entries.Length > 0)
            {
                var dict = entries.ToDictionary();
                istorija.Add(new
                {
                    id = id.ToString(),
                    senderId = dict.ContainsKey("senderId") ? dict["senderId"].ToString() : "",
                    text = dict.ContainsKey("text") ? dict["text"].ToString() : "",
                    time = dict.ContainsKey("timestamp") ? (long)dict["timestamp"] : 0
                });
            }
        }
        return istorija;
    }
}