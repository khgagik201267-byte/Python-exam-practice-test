/* Proves the new Python section gives exactly the same 40 variants as the old pyexam.html.
   Run: sh tests/python-identity.sh */
(function () {
  var bad = [];
  for (var k = 1; k <= 40; k++) {
    var a = JSON.stringify(OLD_VARIANT(k)), b = JSON.stringify(ACP.banks.python.variant(k));
    if (a !== b) bad.push(k);
  }
  return bad.length ? 'FAIL: variants differ: ' + bad.join(', ') : 'OK: all 40 Python variants are identical to pyexam.html';
})();
