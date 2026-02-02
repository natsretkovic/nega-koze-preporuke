using Microsoft.AspNetCore.Mvc;
using StackExchange.Redis;

[ApiController]
[Route("api/[controller]")]
public class ChatController : ControllerBase
{
    private readonly IDatabase _redis;

    public ChatController(IConnectionMultiplexer redis)
    {
        this._redis = redis.GetDatabase();
    }

    [HttpGet("moje-poruke/{userId}")]
    public async Task<IActionResult> GetUserChats(string userId)
    {
        var chatIds = await _redis.SetMembersAsync($"user:{userId}:chats");
        var batch = _redis.CreateBatch();
        var tasks = chatIds.Select(async chatId =>
        {
            var lastIds = await _redis.SortedSetRangeByRankAsync($"chat:{chatId}:index", -1, -1);
            string lastText = "";
            if (lastIds.Length > 0)
                lastText = await _redis.HashGetAsync($"msg:{lastIds[0]}", "text");

            return new { ChatId = chatId.ToString(), PoslednjaPoruka = lastText };
        }).ToList();

        var rezultat = await Task.WhenAll(tasks);
        return Ok(rezultat);
    }
}