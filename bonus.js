let majorityElement = function(nums) {
    let temp  = nums[0];
    let count = 0;

    for (let i = 0; i < nums.length; i++) {
        if (count === 0) {
            temp  = nums[i];
        }

        if (nums[i] === temp ) {
            count++;
        } else {
            count--;
        }
    }
    return temp ;
};
let nums=[2,3,5,3,3];
console.log(majorityElement(nums));
