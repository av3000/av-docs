/**
 * https://www.youtube.com/watch?v=3OamzN90kPg&list=PLot-Xpze53ldVwtstag2TL4HQhAnC8ATf&index=3
 *
 * Contains Duplicate
 *
 * Example 1:
 * Input: Nums = [1,2,3,1]
 * Output: true
 *
 * Example 2:
 * Input: Nums = [1,2,3,4]
 * Output: false
 *
 * Example 3:
 * Input: Nums = [1,1,1,3,2,2,3,2,1,1]
 * Output: true
 *
 *
 * Solution 1 - Brute Force:
 *
 * First way is brute force - loop through element at nums[n] and compare it with every other number of the array
 * Looping one number with every other elements is O(n), but because we might need to loop all the numbers it becomes O(n²).
 *
 * Result is:
 * Time: O(n²)- beccause we might loop every element with against every element
 * Space: O(1) - because we dont need any extra memory
 *
 *
 * Solution 2 - Sorting
 * With sorted array all the duplicates will be adjacent (grouped next to each other).
 * This makes us iterate the array only once.
 *
 * Result is:
 * Time: O(n log n) - because sorting takes extra memory
 * Space: O(1) - no need for extra space(not counting space for sorting algorithm)
 *
 *
 * Solution 3 - Sorting, and using HashSet
 * Instead of sorting, we use extra memory
 * Inserting to HashSet costs O(1) in time, but it allows us to check if certain value already exists
 * If first number is 1 and its not in the HashSet, we add it, and next time we encounter number 1 we know there are duplicates.
 *
 * Result is:
 * Time: O(n) - because we only need to loop array once.
 * Space: O(n) - because we had to create the HashSet.
 *
 */

function containsDuplicate(nums, type) {
  console.log(nums);
  if (type === "brute") {
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        let isDuplicate = nums[i] === nums[j];
        if (isDuplicate) {
          console.log(`${nums[i]} is duplicate of ${nums[j]}`);
          return isDuplicate;
        }
      }
    }
  } else if (type === "smart") {
    let numSet = new Set();
    for (let i = 0; i < nums.length; i++) {
      if (numSet.has(nums[i])) {
        console.log(`${nums[i]} is duplicate`);
        return true;
      } else {
        numSet.add(nums[i]);
      }
    }
  }

  console.log("no duplicates");
  return false;
}

containsDuplicate([1, 2, 3, 1], "smart");
containsDuplicate([1, 2, 3, 4], "smart");
containsDuplicate([2, 43, 5, 6, 7, 86, 3, 4, 1], "smart");
containsDuplicate(
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 1, 1, 2, 2, 4, 5, 6, 6, 2, 7],
  "smart",
);

// containsDuplicate([1, 2, 3, 1]);
// containsDuplicate([1, 2, 3, 4]);
// containsDuplicate([2, 43, 5, 6, 7, 86, 3, 4, 1]);
// containsDuplicate([1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 1, 1, 2, 2, 4, 5, 6, 6, 2, 7]);
