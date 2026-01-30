# Heroku MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/heroku)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for integrating with the Heroku cloud platform. This server enables AI assistants to manage applications, dynos, add-ons, domains, pipelines, and more through Heroku's Platform API.

## Features

- **App Management** - Create, configure, and manage Heroku applications
- **Addon Management** - Provision and manage add-on services
- **Collaborator Management** - Manage app collaborators and permissions
- **Config Management** - Access and update config vars
- **Domain Management** - Configure custom domains
- **Dyno Management** - Scale and manage dynos
- **Log Access** - Stream and access application logs
- **Pipeline Management** - Manage deployment pipelines and promotions
- **Release Management** - View and manage releases
- **Space Management** - Manage private spaces
- **SSL Management** - Configure SSL certificates
- **Team Management** - Manage teams and team apps

## Quick Start

The easiest way to get started is using the [Primrose SDK](https://github.com/primrose-ai/primrose-mcp):

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseClient } from 'primrose-mcp';

const client = new PrimroseClient({
  service: 'heroku',
  headers: {
    'X-Heroku-API-Key': 'your-api-key'
  }
});
```

## Manual Installation

```bash
# Clone and install
git clone https://github.com/primrose-ai/primrose-mcp-heroku.git
cd primrose-mcp-heroku
npm install

# Build
npm run build

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Heroku-API-Key` | Heroku API key (Bearer token) |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Heroku-Base-URL` | Override the default API base URL |

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CHARACTER_LIMIT` | 50000 | Maximum response character limit |
| `DEFAULT_PAGE_SIZE` | 20 | Default pagination size |
| `MAX_PAGE_SIZE` | 100 | Maximum pagination size |

## Available Tools

### App Tools
- Create and manage Heroku applications
- Access app information and settings
- Delete and transfer apps

### Addon Tools
- Provision add-on services
- List and manage add-ons
- Access add-on configurations

### Collaborator Tools
- Add and remove collaborators
- Manage collaborator permissions

### Config Tools
- Get and set config vars
- Manage environment configuration

### Domain Tools
- Add custom domains
- Configure domain settings
- Manage domain certificates

### Dyno Tools
- Scale dynos
- Restart dynos
- Access dyno information

### Log Tools
- Stream application logs
- Access log drains
- Configure log settings

### Pipeline Tools
- Create deployment pipelines
- Promote between stages
- Manage pipeline couplings

### Release Tools
- View release history
- Rollback releases
- Access release information

### Space Tools
- Create private spaces
- Manage space settings
- Access space information

### SSL Tools
- Configure SSL endpoints
- Manage SSL certificates
- Update SSL settings

### Team Tools
- Manage teams
- Access team apps
- Configure team settings

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Run type checking
npm run typecheck
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Heroku Platform API Documentation](https://devcenter.heroku.com/articles/platform-api-reference)
- [Heroku Dev Center](https://devcenter.heroku.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)

## License

MIT
