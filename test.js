const run = async () => {
  const response = await fetch("http://localhost:3000/api/send-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      firstName: "Alice",
      lastName: "Wonderland",
      emailAddress: "alice@example.com",
      message: "I love your portfolio!"
    })
  });
  console.log(await response.text());
}
run();
