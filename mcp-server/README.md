# CRUX MindWiki MCP Server

A Model Context Protocol (MCP) server that provides AI coders with programmatic access to the CRUX Mind Registry.

## Features

🧠 **Mind Discovery**: List and search through all 67+ minds in the registry
🔍 **Advanced Search**: Filter by manifold type, capabilities, or fuzzy text search  
📊 **Manifold Analysis**: Get statistical breakdowns by geometric topology
🎯 **Code Access**: Extract implementation snippets and documentation
📄 **Page Generation**: Auto-generate wiki content for any mind

## Available Tools

### `list_minds`
List all minds with optional filtering
```json
{
  "manifold_type": "Möbius Strip",
  "capability": "reasoning", 
  "limit": 20
}
```

### `get_mind_details`
Get complete information about a specific mind
```json
{
  "mind_id": "ArchitectureMind"
}
```

### `search_minds`
Search minds with fuzzy matching
```json
{
  "query": "architecture analysis",
  "manifold_types": ["Möbius Strip", "Klein Bottle"],
  "capabilities": ["reasoning", "analysis"]
}
```

### `get_manifold_analysis`
Statistical analysis grouped by manifold topology
```json
{}
```

### `generate_mind_page_data`
Generate auto-formatted page content
```json
{
  "mind_id": "ArchitectureMind"
}
```

### `get_mind_code_snippet`
Extract key implementation code
```json
{
  "mind_id": "ArchitectureMind",
  "max_length": 500
}
```

## Setup

1. **Install dependencies:**
```bash
cd mcp-server
npm install
```

2. **Test the server:**
```bash
npm start
```

3. **Configure Claude Desktop:**
Add to your Claude Desktop config file:
```json
{
  "mcpServers": {
    "crux-mindwiki": {
      "command": "node",
      "args": ["/path/to/crux-mindwiki/mcp-server/server.js"],
      "env": {}
    }
  }
}
```

## Usage Examples

### AI Coder Workflows

**Finding minds for a task:**
```
"Find minds that specialize in code analysis and debugging"
→ Uses search_minds with query "code analysis debugging"
→ Returns relevant minds like DebuggingMind, CodeReviewMind
```

**Understanding manifold capabilities:**
```
"What minds use Möbius Strip topology and what are they good at?"
→ Uses get_manifold_analysis to show Möbius Strip minds
→ Shows ArchitectureMind, DebuggingMind, etc. with their capabilities
```

**Getting implementation details:**
```
"Show me how ArchitectureMind processes architectural decisions"
→ Uses get_mind_details + get_mind_code_snippet
→ Returns metadata, capabilities, and key code snippets
```

**Auto-generating documentation:**
```
"Generate a complete page for HyperbolicCreativeMind"
→ Uses generate_mind_page_data
→ Returns formatted content with personality, examples, etc.
```

## Integration Benefits

- ✅ **No API keys needed** - Direct file access to registry
- ✅ **Real-time data** - Always current with your mind registry
- ✅ **Rich metadata** - Manifold types, capabilities, dependencies
- ✅ **Code analysis** - Source code snippets and documentation
- ✅ **Auto-generation** - Dynamic content creation for wikis

## Architecture

The MCP server reads directly from `mind-registry.json` and provides structured access to:
- Mind metadata (manifold types, capabilities, descriptions)
- Source code analysis and snippets
- Generated personality profiles and interactions
- Manifold-based statistical analysis
- Auto-generated page content

Perfect for AI coding assistants that need to understand and work with your cognitive architecture!