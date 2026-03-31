const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Union-Find (Disjoint Set) data structure
class UnionFind {
  constructor(nodes) {
    this.parent = {};
    this.rank = {};
    for (const node of nodes) {
      this.parent[node.id] = node.id;
      this.rank[node.id] = 0;
    }
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // Path compression
    }
    return this.parent[x];
  }

  union(x, y) {
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX === rootY) {
      return false; // Would form a cycle
    }

    // Union by rank
    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
    return true;
  }

  connected(x, y) {
    return this.find(x) === this.find(y);
  }
}

// Kruskal's Algorithm
function kruskal(nodes, edges) {
  // Sort edges by weight ascending
  const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);

  const uf = new UnionFind(nodes);
  const steps = [];
  const mstEdges = [];
  let totalWeight = 0;

  for (const edge of sortedEdges) {
    const accepted = uf.union(edge.from, edge.to);

    steps.push({
      from: edge.from,
      to: edge.to,
      weight: edge.weight,
      accepted: accepted
    });

    if (accepted) {
      mstEdges.push({
        from: edge.from,
        to: edge.to,
        weight: edge.weight
      });
      totalWeight += edge.weight;
    }
  }

  return {
    steps,
    totalWeight: Math.round(totalWeight * 100) / 100,
    mstEdges
  };
}

// POST /api/kruskal endpoint
app.post('/api/kruskal', (req, res) => {
  try {
    const { nodes, edges } = req.body;

    if (!nodes || !edges || !Array.isArray(nodes) || !Array.isArray(edges)) {
      return res.status(400).json({
        error: 'Invalid input. Expected { nodes: [...], edges: [...] }'
      });
    }

    if (nodes.length === 0) {
      return res.status(400).json({ error: 'At least one node is required' });
    }

    const result = kruskal(nodes, edges);
    res.json(result);
  } catch (error) {
    console.error('Error in /api/kruskal:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`MST Visualizer server running at http://localhost:${PORT}`);
});
