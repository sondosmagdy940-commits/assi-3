const { log } = require("node:console");
const fs = require("node:fs")
const path = require("node:path");
const absolutePath = path.resolve("./big.txt");

//part1:q1
const readFileStream = fs.createReadStream(absolutePath,{encoding:"utf-8",
    highWaterMark:1000});

readFileStream.on("data",(chunk)=>{
    console.log("===============data==============")
    console.log(chunk);
    
})    

//part1:q2
const absolutePath2 = path.resolve("./source.txt");
const absolutePath3 = path.resolve("./dest.txt");

const writeFileStream = fs.createWriteStream(absolutePath3);
const readFileStream2 = fs.createReadStream(absolutePath2,{encoding:"utf-8",
    highWaterMark:1000});
readFileStream2.on("data",(chunk)=>{
   writeFileStream.write(chunk)
    
})

//part1:q3
const { createGzip } = require("node:zlib")
const gzip = createGzip();
const absolutePath4 = path.resolve("./data.txt");
const absolutePath5 = path.resolve("./data2.gz");
const writeFileStream5 = fs.createWriteStream(absolutePath5);
const readFileStreamData = fs.createReadStream(absolutePath4,{highWaterMark:1000});


readFileStreamData.pipe(gzip).pipe(writeFileStream5);

//part 2
const http = require('http');
const filePath = path.join(__dirname, 'users.json');

function readData() {
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([]));
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
}

function writeData(data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');

    const urlParts = req.url.split('/');
    const method = req.method;
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        let parsedBody = {};
        if (body) {
            try { parsedBody = JSON.parse(body); } catch (e) { }
        }

        if (method === 'POST' && req.url === '/user') {
            const users = readData();
            const { name, age, email } = parsedBody;

            const emailExists = users.some(u => u.email === email);
            if (emailExists) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ message: "Email already exists." }));
            }
            const newId = users.length > 0 ? users[users.length - 1].id + 1 : 1;

            const newUser = { id: newId, name, age, email };
            users.push(newUser);
            writeData(users);

            res.statusCode = 201;
            return res.end(JSON.stringify({ message: "User added successfully." }));
        }

        if (method === 'GET' && req.url === '/user') {
            const users = readData();
            res.statusCode = 200;
            return res.end(JSON.stringify(users));
        }

        if (urlParts[1] === 'user' && urlParts[2]) {
            const userId = parseInt(urlParts[2]);
            const users = readData();
            const userIndex = users.findIndex(u => u.id === userId);

            if (method === 'GET') {
                if (userIndex === -1) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ message: "User not found." }));
                }
                res.statusCode = 200;
                return res.end(JSON.stringify(users[userIndex]));
            }

            if (method === 'PATCH') {
                if (userIndex === -1) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ message: "User ID not found." }));
                }

                if (parsedBody.name) users[userIndex].name = parsedBody.name;
                if (parsedBody.age) users[userIndex].age = parsedBody.age;
                if (parsedBody.email) users[userIndex].email = parsedBody.email;

                writeData(users);
                res.statusCode = 200;
                return res.end(JSON.stringify({ message: "User age updated successfully." }));
            }

            if (method === 'DELETE') {
                if (userIndex === -1) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({ message: "User ID not found." }));
                }
                users.splice(userIndex, 1);
                writeData(users);

                res.statusCode = 200;
                return res.end(JSON.stringify({ message: "User deleted successfully." }));
            }
        }

        res.statusCode = 404;
        res.end(JSON.stringify({ message: "Route not found" }));
    });
});

server.listen(5000, () => {
    console.log('Server is running on http://localhost:5000');
});





//part3:
//q1:The Event Loop is a mechanism in Node.js that continuously checks the call stack and callback queue. It allows Node.js to perform non-blocking asynchronous operations by executing callbacks when asynchronous tasks are completed.

//q2:Libuv is a C library used by Node.js to provide asynchronous I/O operations. It manages the Event Loop, thread pool, file system operations, networking, and other asynchronous tasks.

//q3:Node.js delegates asynchronous operations to Libuv. Libuv executes the operation using the operating system or thread pool. Once completed, the callback is placed in the callback queue, and the Event Loop executes it when the call stack becomes empty.

//q4:The Call Stack executes functions. The Event Queue stores completed asynchronous callbacks waiting to run. The Event Loop continuously checks if the Call Stack is empty and moves callbacks from the queue to the stack for execution.

//q5:The Node.js Thread Pool is managed by Libuv and is used to execute certain asynchronous operations such as file system tasks, cryptography, and DNS lookups. The default size is 4 threads and can be changed using the UV_THREADPOOL_SIZE environment variable.

//q6:Blocking code stops the execution of the program until the operation is completed. Non-blocking code allows the program to continue executing while the operation is processed asynchronously. Node.js uses non-blocking I/O to improve performance and scalability


