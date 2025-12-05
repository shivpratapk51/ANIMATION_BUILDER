import path from 'path'
export default function renderFile(req, res) {
  const url = req.query.url;
  // HARDCODED PATH for safety, or pass via query param (risky!)
  console.log(url);

  const absolutePath = url;

  //   // Send the file directly to the browser
  res.sendFile(path.resolve(absolutePath));
}
