
function validateAppName(name) {
    if (!name) return false;
    return /^[A-Za-z][A-Za-z0-9]+$/.test(name);
  }
  

  function validatePackageName(pkg) {
    if (!pkg) return false;
  
    if (pkg !== pkg.toLowerCase()) return false;
  
    const parts = pkg.split('.');
    if (parts.length < 2) return false;
  
    const segmentRegex = /^[a-z][a-z0-9_]*$/;
  
    for (const part of parts) {
      if (!segmentRegex.test(part)) return false;
      if (RESERVED_KEYWORDS.has(part)) return false;
    }
  
    return true;
  }
  

  function isTwoSegmentPackage(pkg) {
    if (!pkg) return false;
    return pkg.split('.').length === 2;
  }
  
  const RESERVED_KEYWORDS = new Set([
    'android',
    'ios',
    'react',
    'native',
    'app',
    'test',
    'debug',
  ]);
  
  module.exports = {
    validateAppName,
    validatePackageName,
    isTwoSegmentPackage,
  };
  