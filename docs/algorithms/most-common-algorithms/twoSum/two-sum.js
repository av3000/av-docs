/*

Two Sum

Given an array of integers, return indices of the two numbers such that they add up to a specific target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

Example:

Given nums = [2, 7, 11, 15], target = 9,

Because nums[0] + nums[1] = 2 + 7 = 9,
return [0, 1].

*/

function twoSum(givenNums, target) {
  // Brute force - not very efficient, going through entire length of N.
  // N * N -> O(n²)
  // for (let i = 0; i < givenNums.length; i++) {
  //   if (givenNums[i] + givenNums[i + 1] === target) {
  //     return [givenNums[0], givenNums[i]];
  //   }
  // }

  // More efficient way is finding difference between the target and current value
  // target - givenNums[i] = 4 - 1 = 3, is the only value we can add to get the target value,
  // look if there is a value of 3 in the array, with no need to check every number.
  // Most efficient way is to make hash map of every value in our input to instantly check for value.

  // We have to start with an empty hashmap(val, index) to avoid checking for the same first current value, which we would always find.
  // We compare target - givenNums[i], until we reach the needed difference number. We are guaranteed when we reach the second number, that the first one is already in the hashmap.
  // Since we are iterating through array once, and adding each value to our hash map is a constant time operation and we are checking if the value exists which is also a constant time operation -> time complexity Big O(n)
  // With this we do use memory and potentially we could add every value to the hash map which also results in Big O(n)

  const prevMap = new Map(); // value : index
  let diff = 0;

  for (let i = 0; i < givenNums.length; i++) {
    diff = target - givenNums[i];
    if (prevMap.has(diff)) {
      return [prevMap.get(diff), i];
    }

    prevMap.set(givenNums[i], i);
  }

  console.log("not found!...");
  return prevMap;
}
// Inspiration https://youtu.be/KLlXCFG5TnA?list=PLot-Xpze53ldVwtstag2TL4HQhAnC8ATf

twoSum([2, 7, 11, 15], 9);
twoSum([2, 1, 5, 3], 4);
