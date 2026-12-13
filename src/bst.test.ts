import { describe, expect, it } from 'vitest'
import {
  contains, fromValues, height, inorder, insert, layout,
  levelOrder, postorder, preorder, remove,
} from './bst'

const tree = () => fromValues([50, 30, 70, 20, 40, 60, 80])

describe('insert / contains', () => {
  it('keeps in-order output sorted', () => {
    expect(inorder(tree())).toEqual([20, 30, 40, 50, 60, 70, 80])
  })

  it('ignores duplicates', () => {
    expect(inorder(insert(tree(), 40))).toEqual([20, 30, 40, 50, 60, 70, 80])
  })

  it('finds present values and rejects absent ones', () => {
    expect(contains(tree(), 60)).toBe(true)
    expect(contains(tree(), 55)).toBe(false)
    expect(contains(null, 1)).toBe(false)
  })
})

describe('remove', () => {
  it('removes a leaf', () => {
    expect(inorder(remove(tree(), 20))).toEqual([30, 40, 50, 60, 70, 80])
  })

  it('removes a node with one child', () => {
    const t = remove(tree(), 20)
    expect(inorder(remove(t, 30))).toEqual([40, 50, 60, 70, 80])
  })

  it('removes a node with two children via its successor', () => {
    const t = remove(tree(), 50)
    expect(t?.val).toBe(60)
    expect(inorder(t)).toEqual([20, 30, 40, 60, 70, 80])
  })

  it('removing an absent value or from an empty tree is a no-op', () => {
    expect(inorder(remove(tree(), 99))).toEqual(inorder(tree()))
    expect(remove(null, 1)).toBeNull()
  })
})

describe('traversals', () => {
  it('pre-order visits root before subtrees', () => {
    expect(preorder(tree())).toEqual([50, 30, 20, 40, 70, 60, 80])
  })

  it('post-order visits root after subtrees', () => {
    expect(postorder(tree())).toEqual([20, 40, 30, 60, 80, 70, 50])
  })

  it('level-order goes breadth-first', () => {
    expect(levelOrder(tree())).toEqual([50, 30, 70, 20, 40, 60, 80])
    expect(levelOrder(null)).toEqual([])
  })
})

describe('height and layout', () => {
  it('a degenerate sorted tree has height equal to its size', () => {
    expect(height(fromValues([1, 2, 3, 4, 5]))).toBe(5)
    expect(height(tree())).toBe(3)
    expect(height(null)).toBe(0)
  })

  it('gives every node a unique x inside the canvas, even when degenerate', () => {
    const { nodes, edges, width, height: h } = layout(fromValues([1, 2, 3, 4, 5, 6, 7, 8]))
    expect(new Set(nodes.map((n) => n.x)).size).toBe(8)
    expect(edges).toHaveLength(7)
    for (const n of nodes) {
      expect(n.x).toBeGreaterThan(0)
      expect(n.x).toBeLessThan(width)
      expect(n.y).toBeLessThan(h)
    }
  })

  it('handles an empty tree', () => {
    expect(layout(null)).toMatchObject({ nodes: [], edges: [] })
  })
})
