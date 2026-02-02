using SkincareApi.Configurations;
using Neo4jClient;
using Newtonsoft.Json.Serialization;
using Newtonsoft.Json;

namespace SkincareApi.Services
{
    public class Neo4jService
    {
        private readonly IGraphClient _client;
        private readonly SemaphoreSlim _connectionLock = new SemaphoreSlim(1, 1);
        private bool _isConnected = false;

        public Neo4jService(Neo4jConfiguration config)
        {
            config.Validate();
        
           var boltClient = new BoltGraphClient(
                new Uri(config.uri!), 
                config.username, 
                config.password
            );
            
            boltClient.JsonContractResolver = new CamelCasePropertyNamesContractResolver();

            _client = boltClient;
            _client.ConnectAsync().Wait();
        }

        private async Task EnsureConnectedAsync()
        {
            if (_isConnected) return;

            await _connectionLock.WaitAsync();
            try
            {
                if (!_isConnected)
                {
                    await _client.ConnectAsync();
                    _isConnected = true;
                }
            }
            finally
            {
                _connectionLock.Release();
            }   
        }

        public async Task<IGraphClient> GetClientAsync()
        {
            //await EnsureConnectedAsync();
            return _client;
        }
    }
}