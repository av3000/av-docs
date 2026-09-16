/**
 * https://www.youtube.com/watch?v=u89i60lYx8U
 * 
 * Pivot Index
 * 
 * 
 * Example 1:
Input: nums = [1,7,3,6,5,6]
Output: 3
Explanation:
The pivot index is 3.
Left sum = nums[0] + nums[1] + nums[2] = 1 + 7 + 3 = 11
Right sum = nums[4] + nums[5] = 5 + 6 = 11


 * Example 2:
Input: nums = [1,2,3]
Output: -1
Explanation:
There is no index that satisfies the conditions in the problem statement.


 * Example 3:
Input: nums = [2,1,-1]
Output: 0
Explanation:
The pivot index is 0.
Left sum = 0 (no elements to the left of index 0)
Right sum = nums[1] + nums[2] = 1 + -1 = 0

Constraints:

1 <= nums.length <= 104
-1000 <= nums[i] <= 1000
 */

function pivotIndex(nums) {
  const total = nums.reduce((aSum, b) => aSum + b, 0); // O(n) looping all array.
  console.log(`total is ${total}`);
  let leftSum = 0;

  for (let i = 0; i < nums.length; i++) {
    rightSum = total - leftSum - nums[i];
    console.log("rightSum is ", rightSum);
    if (leftSum === rightSum) {
      console.log(`the pivot index is ${i}`);
      return i;
    }
    leftSum = leftSum + nums[i];
  }

  console.log("no pivotIndex found");
  return -1;
}

pivotIndex([1, 7, 3, 6, 5, 6]);

pivotIndex([1, 2, 3]);
