# binary-tree-visualizer

Insert, delete, and search nodes in a Binary Search Tree, then watch each
traversal visit the nodes one by one.

## Traversals

- **In-order** (left → root → right) — produces sorted output for a BST
- **Pre-order** (root → left → right) — useful for copying the tree
- **Post-order** (left → right → root) — useful for deletion
- **BFS** — level by level, left to right

Each traversal animates: the current node lights up, visited nodes stay
shaded, and the visit order builds up under the tree.

## Features

- Insert a value by typing it and pressing Enter (duplicates are rejected
  with a message, not silently ignored)
- Delete any node — leaf, one child, and two children (replaced by its
  in-order successor) are all handled
- Search highlights the node if it exists
- Layout positions nodes by in-order rank, so they never overlap and a
  degenerate tree grows the canvas instead of running off the edge
- Reset back to the starter tree

## Run

```bash
npm install
npm run dev
```

```bash
npm test        # insert/delete/traversal/layout tests in src/bst.test.ts
npm run build   # type-check + production build into dist/
```

## Notes

This is a plain BST, not a self-balancing one. If you insert values in sorted
order (1, 2, 3, 4...) it degenerates into a linked list. That is actually a
useful thing to visualize — try it, then run BFS vs. in-order on the result.
