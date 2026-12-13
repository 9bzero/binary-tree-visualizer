export interface BstNode {
  val: number
  left: BstNode | null
  right: BstNode | null
}

/** Insert a value; duplicates are ignored (the tree holds each value once). */
export function insert(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null }
  if (val < root.val) return { ...root, left: insert(root.left, val) }
  if (val > root.val) return { ...root, right: insert(root.right, val) }
  return root
}

export function fromValues(values: number[]): BstNode | null {
  return values.reduce<BstNode | null>((tree, v) => insert(tree, v), null)
}

export function contains(root: BstNode | null, val: number): boolean {
  let cur = root
  while (cur) {
    if (val === cur.val) return true
    cur = val < cur.val ? cur.left : cur.right
  }
  return false
}

/**
 * Remove a value. The two-children case replaces the node with its in-order
 * successor (the smallest value in the right subtree) and removes that.
 * Removing a value that is not in the tree changes nothing.
 */
export function remove(root: BstNode | null, val: number): BstNode | null {
  if (!root) return null
  if (val < root.val) return { ...root, left: remove(root.left, val) }
  if (val > root.val) return { ...root, right: remove(root.right, val) }
  if (!root.left) return root.right
  if (!root.right) return root.left
  let successor = root.right
  while (successor.left) successor = successor.left
  return { ...root, val: successor.val, right: remove(root.right, successor.val) }
}

export function inorder(root: BstNode | null): number[] {
  return root ? [...inorder(root.left), root.val, ...inorder(root.right)] : []
}

export function preorder(root: BstNode | null): number[] {
  return root ? [root.val, ...preorder(root.left), ...preorder(root.right)] : []
}

export function postorder(root: BstNode | null): number[] {
  return root ? [...postorder(root.left), ...postorder(root.right), root.val] : []
}

/** Breadth-first: level by level, left to right. */
export function levelOrder(root: BstNode | null): number[] {
  if (!root) return []
  const out: number[] = []
  const queue: BstNode[] = [root]
  while (queue.length > 0) {
    const node = queue.shift()!
    out.push(node.val)
    if (node.left) queue.push(node.left)
    if (node.right) queue.push(node.right)
  }
  return out
}

export function height(root: BstNode | null): number {
  return root ? 1 + Math.max(height(root.left), height(root.right)) : 0
}

export interface PlacedNode {
  val: number
  x: number
  y: number
}

export interface TreeLayout {
  nodes: PlacedNode[]
  edges: [PlacedNode, PlacedNode][]
  width: number
  height: number
}

const X_GAP = 56
const Y_GAP = 72
const PAD = 36

/**
 * Lay the tree out by in-order position: a node's x is its rank in the
 * in-order sequence, its y is its depth. Nodes can never overlap, and a
 * degenerate (sorted-insert) tree just gets wider/taller instead of
 * running off the edge of a fixed-size canvas.
 */
export function layout(root: BstNode | null): TreeLayout {
  const nodes: PlacedNode[] = []
  const edges: [PlacedNode, PlacedNode][] = []
  let rank = 0
  let maxDepth = 0

  const walk = (node: BstNode | null, depth: number): PlacedNode | null => {
    if (!node) return null
    const left = walk(node.left, depth + 1)
    const placed: PlacedNode = { val: node.val, x: PAD + rank * X_GAP, y: PAD + depth * Y_GAP }
    rank += 1
    maxDepth = Math.max(maxDepth, depth)
    nodes.push(placed)
    const right = walk(node.right, depth + 1)
    if (left) edges.push([placed, left])
    if (right) edges.push([placed, right])
    return placed
  }
  walk(root, 0)

  return {
    nodes,
    edges,
    width: Math.max(320, PAD * 2 + Math.max(0, rank - 1) * X_GAP),
    height: PAD * 2 + maxDepth * Y_GAP,
  }
}
