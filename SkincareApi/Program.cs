using SkincareApi.Services;
using SkincareApi.Configurations;
using DotNetEnv;
using StackExchange.Redis;


Env.Load();
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddSingleton<Neo4jService>();
builder.Services.AddSingleton(Neo4jConfiguration.Local);

var redisConnectionString = builder.Configuration.GetConnectionString("Redis")!;
var redis = ConnectionMultiplexer.Connect(redisConnectionString);
builder.Services.AddSingleton<IConnectionMultiplexer>(redis);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});
builder.Services.AddSignalR()
    .AddStackExchangeRedis("localhost:6379");

var app = builder.Build();
app.UseRouting();

app.UseCors("AllowAll");


if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Neo4J API V1");
        c.RoutePrefix = string.Empty;
    });
}


app.MapControllers();
app.MapHub<UserChat>("/chat");
app.Run();