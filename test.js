import pc from 'parse-curl';
try {
  const result = pc(`curl -X POST https://api.exa.com/users \\
    -H 'Authorization: Bearer xyz' \\
    -d '{"foo":"bar"}'`);
  console.log(JSON.stringify(result, null, 2));
} catch (e) {
  console.error("Error", e);
}
