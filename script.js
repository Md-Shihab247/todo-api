let fs = require("fs");
let http = require("http");
let path = require("path");
const { json } = require("stream/consumers");
let File_data = path.join(__dirname, "todo.json");
let port = 3000;

function readTOdos() {
  let data = fs.readFileSync(File_data, "utf8");
  return data === "" ? [] : JSON.parse(data);
}

function WriteTOdos(todo) {
  fs.writeFileSync(File_data, JSON.stringify(todo, null, 2));
}

let server = http.createServer((req, res) => {
  let method = req.method;
  let url = req.url;

  // =========Show TODo with GET request==========

  if (url === "/" && method === "GET") {
    let getData = JSON.stringify(readTOdos());
    res.end(getData);
  }

  // =========Add ToDo with POST request==========

  if (url === "/" && method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      let { title } = JSON.parse(body);
      if (!title) {
        res.end(JSON.stringify({ error: "Title is required" }));
        return;
      } else {
        let todos = readTOdos();
        let todo = {
          title: title,
          id: todos.length + 1,
          completed: false,
        };
        todos.push(todo);
        WriteTOdos(todos);
        res.end(JSON.stringify({ success: "Todo added successfully" }));
      }
    });
  }

  // =========delete ToDo with DELETE request=======
  if (url === "/" && method === "DELETE") {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      let { id } = JSON.parse(body);
      let todos = readTOdos();
      todos = todos.filter((item) => item.id !== Number(id));
      WriteTOdos(todos);
      res.end(JSON.stringify({ success: "Todo deleted successfully" }));
    });
  }

  // =========Edit ToDo with PATCH request==========
  if (url === "/" && method === "PATCH") {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      let { id, title } = JSON.parse(body);
      if (id && title) {
        let todos = readTOdos();
        todos.forEach((item) => {
          if (item.id === Number(id)) {
            item.title = title;
          }
        });
        WriteTOdos(todos);
        res.end(JSON.stringify({ success: "Todo updated successfully" }));
      } else {
        res.end(
          JSON.stringify({ error: "please provide id and updated title" })
        );
      }
    });
  }
});

server.listen(port, () => {
  console.log(`server successfully connected -> ${port}`);
});
