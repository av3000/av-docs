/**
 * https://www.youtube.com/watch?v=D0X0BONOQhI
 * https://leetcode.com/problems/intersection-of-two-linked-lists/description/
 *
 * Intersection of 2 Linked lists
 *
 * 
 * 
 * 
  Given the heads of two singly linked-lists headA and headB, return the node at which the two lists intersect. If the two linked lists have no intersection at all, return null.

  For example, the following two linked lists begin to intersect at node c1:

  The test cases are generated such that there are no cycles anywhere in the entire linked structure.

  Note that the linked lists must retain their original structure after the function returns.
 *
 * Solution 1 with extra memory.
 * loop through linked list A and save each value into HashSet O(n).
 * Then loop linked list B and check if current index value exist in HashSet, return value if it does, else -1
 */

getIntersectionNode = function (headA, headB) {
  let l1 = headA;
  let l2 = headB;

  while (l1 !== l2) {
    l1 = l1 ? l1.next : headB;
    l2 = l2 ? l2.next : headA;
  }

  return l1;
};
