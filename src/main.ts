import { merge } from "./merge";

const collection_1 = [1, 4, 7, 10]; // ascending
const collection_2 = [9, 6, 3, 0]; // descending
const collection_3 = [2, 5, 8, 11]; // ascending

console.log("collection_1:", JSON.stringify(collection_1));
console.log("collection_2:", JSON.stringify(collection_2));
console.log("collection_3:", JSON.stringify(collection_3));
console.log("merged      :", JSON.stringify(merge(collection_1, collection_2, collection_3)));
