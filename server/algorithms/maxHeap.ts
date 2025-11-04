export interface HeapNode<T> {
  item: T;
  distance: number;
}

export class MaxHeap<T> {
  private heap: HeapNode<T>[] = [];
  private maxSize: number;

  constructor(maxSize: number) {
    this.maxSize = maxSize;
  }

  size(): number {
    return this.heap.length;
  }

  max(): number {
    return this.heap.length > 0 ? this.heap[0].distance : Infinity;
  }

  insert(item: T, distance: number): void {
    if (this.heap.length < this.maxSize) {
      this.heap.push({ item, distance });
      this.bubbleUp(this.heap.length - 1);
    } else if (distance < this.heap[0].distance) {
      this.heap[0] = { item, distance };
      this.bubbleDown(0);
    }
  }

  getSorted(): HeapNode<T>[] {
    return [...this.heap].sort((a, b) => a.distance - b.distance);
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      
      if (this.heap[index].distance <= this.heap[parentIndex].distance) {
        break;
      }

      [this.heap[index], this.heap[parentIndex]] = [
        this.heap[parentIndex],
        this.heap[index],
      ];
      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    while (true) {
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;
      let largest = index;

      if (
        leftChild < this.heap.length &&
        this.heap[leftChild].distance > this.heap[largest].distance
      ) {
        largest = leftChild;
      }

      if (
        rightChild < this.heap.length &&
        this.heap[rightChild].distance > this.heap[largest].distance
      ) {
        largest = rightChild;
      }

      if (largest === index) {
        break;
      }

      [this.heap[index], this.heap[largest]] = [
        this.heap[largest],
        this.heap[index],
      ];
      index = largest;
    }
  }
}
