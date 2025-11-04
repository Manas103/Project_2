from typing import Generic, TypeVar, List, Tuple

T = TypeVar('T')

class HeapNode:
    def __init__(self, item, distance: float):
        self.item = item
        self.distance = distance

class MaxHeap(Generic[T]):
    def __init__(self, max_size: int):
        self.heap: List[HeapNode] = []
        self.max_size = max_size

    def size(self) -> int:
        return len(self.heap)

    def max(self) -> float:
        return self.heap[0].distance if self.heap else float('inf')

    def insert(self, item: T, distance: float) -> None:
        if len(self.heap) < self.max_size:
            self.heap.append(HeapNode(item, distance))
            self._bubble_up(len(self.heap) - 1)
        elif distance < self.heap[0].distance:
            self.heap[0] = HeapNode(item, distance)
            self._bubble_down(0)

    def get_sorted(self) -> List[HeapNode]:
        return sorted(self.heap, key=lambda x: x.distance)

    def _bubble_up(self, index: int) -> None:
        while index > 0:
            parent_index = (index - 1) // 2

            if self.heap[index].distance <= self.heap[parent_index].distance:
                break

            self.heap[index], self.heap[parent_index] = (
                self.heap[parent_index],
                self.heap[index]
            )
            index = parent_index

    def _bubble_down(self, index: int) -> None:
        while True:
            left_child = 2 * index + 1
            right_child = 2 * index + 2
            largest = index

            if (left_child < len(self.heap) and
                self.heap[left_child].distance > self.heap[largest].distance):
                largest = left_child

            if (right_child < len(self.heap) and
                self.heap[right_child].distance > self.heap[largest].distance):
                largest = right_child

            if largest == index:
                break

            self.heap[index], self.heap[largest] = (
                self.heap[largest],
                self.heap[index]
            )
            index = largest

