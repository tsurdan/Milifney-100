var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/js-yaml/dist/js-yaml.mjs
var NOT_RESOLVED = Symbol("NOT_RESOLVED");
function defineScalarTag(tagName, options) {
  return {
    tagName,
    nodeKind: "scalar",
    implicit: options.implicit ?? false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    implicitFirstChars: options.implicitFirstChars ?? null,
    resolve: options.resolve,
    identify: options.identify,
    represent: options.represent ?? ((data2) => String(data2)),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
__name(defineScalarTag, "defineScalarTag");
function defineSequenceTag(tagName, options) {
  const carrierIsResult = options.finalize === void 0;
  return {
    tagName,
    nodeKind: "sequence",
    implicit: false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    create: options.create,
    addItem: options.addItem,
    finalize: options.finalize ?? ((carrier) => carrier),
    carrierIsResult,
    identify: options.identify,
    represent: options.represent ?? ((data2) => data2),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
__name(defineSequenceTag, "defineSequenceTag");
function defineMappingTag(tagName, options) {
  const carrierIsResult = options.finalize === void 0;
  return {
    tagName,
    nodeKind: "mapping",
    implicit: false,
    matchByTagPrefix: options.matchByTagPrefix ?? false,
    create: options.create,
    addPair: options.addPair,
    has: options.has,
    keys: options.keys,
    get: options.get,
    finalize: options.finalize ?? ((carrier) => carrier),
    carrierIsResult,
    identify: options.identify,
    represent: options.represent ?? ((data2) => data2),
    representTagName: options.representTagName ?? (() => tagName)
  };
}
__name(defineMappingTag, "defineMappingTag");
var strTag = defineScalarTag("tag:yaml.org,2002:str", {
  resolve: (source) => source,
  identify: (data2) => typeof data2 === "string"
});
var NULL_VALUES$1 = [
  "",
  "~",
  "null",
  "Null",
  "NULL"
];
var nullCoreTag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: [
    "",
    "~",
    "n",
    "N"
  ],
  resolve: (source) => {
    if (NULL_VALUES$1.indexOf(source) !== -1)
      return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var nullJsonTag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: ["n"],
  resolve: (source, isExplicit) => {
    if (source === "null" || isExplicit && source === "")
      return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var NULL_VALUES = [
  "",
  "~",
  "null",
  "Null",
  "NULL"
];
var nullYaml11Tag = defineScalarTag("tag:yaml.org,2002:null", {
  implicit: true,
  implicitFirstChars: [
    "",
    "~",
    "n",
    "N"
  ],
  resolve: (source) => {
    if (NULL_VALUES.indexOf(source) !== -1)
      return null;
    return NOT_RESOLVED;
  },
  identify: (object) => object === null,
  represent: () => "null"
});
var TRUE_VALUES$2 = [
  "true",
  "True",
  "TRUE"
];
var FALSE_VALUES$2 = [
  "false",
  "False",
  "FALSE"
];
var boolCoreTag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: [
    "t",
    "T",
    "f",
    "F"
  ],
  resolve: (source) => {
    if (TRUE_VALUES$2.indexOf(source) !== -1)
      return true;
    if (FALSE_VALUES$2.indexOf(source) !== -1)
      return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES$1 = ["true"];
var FALSE_VALUES$1 = ["false"];
var boolJsonTag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: ["t", "f"],
  resolve: (source) => {
    if (TRUE_VALUES$1.indexOf(source) !== -1)
      return true;
    if (FALSE_VALUES$1.indexOf(source) !== -1)
      return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var TRUE_VALUES = [
  "true",
  "True",
  "TRUE",
  "y",
  "Y",
  "yes",
  "Yes",
  "YES",
  "on",
  "On",
  "ON"
];
var FALSE_VALUES = [
  "false",
  "False",
  "FALSE",
  "n",
  "N",
  "no",
  "No",
  "NO",
  "off",
  "Off",
  "OFF"
];
var boolYaml11Tag = defineScalarTag("tag:yaml.org,2002:bool", {
  implicit: true,
  implicitFirstChars: [
    "y",
    "Y",
    "n",
    "N",
    "t",
    "T",
    "f",
    "F",
    "o",
    "O"
  ],
  resolve: (source) => {
    if (TRUE_VALUES.indexOf(source) !== -1)
      return true;
    if (FALSE_VALUES.indexOf(source) !== -1)
      return false;
    return NOT_RESOLVED;
  },
  identify: (object) => Object.prototype.toString.call(object) === "[object Boolean]",
  represent: (object) => object ? "true" : "false"
});
var YAML_INTEGER_IMPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:0o[0-7]+|0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
var YAML_INTEGER_EXPLICIT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$2(source) {
  let value = source;
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-")
      sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b"))
    return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0o"))
    return sign * parseInt(value.slice(2), 8);
  if (value.startsWith("0x"))
    return sign * parseInt(value.slice(2), 16);
  return sign * parseInt(value, 10);
}
__name(parseYamlInteger$2, "parseYamlInteger$2");
function resolveYamlInteger$2(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_INTEGER_EXPLICIT_PATTERN$1.test(source))
      return NOT_RESOLVED;
  } else if (!YAML_INTEGER_IMPLICIT_PATTERN$1.test(source))
    return NOT_RESOLVED;
  const result = parseYamlInteger$2(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
__name(resolveYamlInteger$2, "resolveYamlInteger$2");
var intCoreTag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ..."0123456789"
  ],
  resolve: resolveYamlInteger$2,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_INTEGER_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)$");
var YAML_INTEGER_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1]+|[-+]?0o[0-7]+|[-+]?0x[0-9a-fA-F]+|[-+]?[0-9]+)$");
function parseYamlInteger$1(source) {
  let value = source;
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-")
      sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b"))
    return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0o"))
    return sign * parseInt(value.slice(2), 8);
  if (value.startsWith("0x"))
    return sign * parseInt(value.slice(2), 16);
  return sign * parseInt(value, 10);
}
__name(parseYamlInteger$1, "parseYamlInteger$1");
function resolveYamlInteger$1(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_INTEGER_EXPLICIT_PATTERN.test(source))
      return NOT_RESOLVED;
  } else if (!YAML_INTEGER_IMPLICIT_PATTERN.test(source))
    return NOT_RESOLVED;
  const result = parseYamlInteger$1(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
__name(resolveYamlInteger$1, "resolveYamlInteger$1");
var intJsonTag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: ["-", ..."0123456789"],
  resolve: resolveYamlInteger$1,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_INTEGER_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?0x[0-9a-fA-F_]+|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+|[-+]?(?:0|[1-9][0-9_]*))$");
function parseYamlInteger(source) {
  let value = source.replace(/_/g, "");
  let sign = 1;
  if (value[0] === "-" || value[0] === "+") {
    if (value[0] === "-")
      sign = -1;
    value = value.slice(1);
  }
  if (value.startsWith("0b"))
    return sign * parseInt(value.slice(2), 2);
  if (value.startsWith("0x"))
    return sign * parseInt(value.slice(2), 16);
  if (value.includes(":")) {
    let result = 0;
    for (const part of value.split(":"))
      result = result * 60 + Number(part);
    return sign * result;
  }
  if (value !== "0" && value[0] === "0")
    return sign * parseInt(value, 8);
  return sign * parseInt(value, 10);
}
__name(parseYamlInteger, "parseYamlInteger");
function resolveYamlInteger(source) {
  if (!YAML_INTEGER_PATTERN.test(source))
    return NOT_RESOLVED;
  const result = parseYamlInteger(source);
  return Number.isFinite(result) ? result : NOT_RESOLVED;
}
__name(resolveYamlInteger, "resolveYamlInteger");
var intYaml11Tag = defineScalarTag("tag:yaml.org,2002:int", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ..."0123456789"
  ],
  resolve: resolveYamlInteger,
  identify: (object) => Number.isInteger(object) && !Object.is(object, -0) && object.toString(10).indexOf("e") < 0,
  represent: (object) => object.toString(10)
});
var YAML_FLOAT_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN$1 = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function resolveYamlFloat$2(source) {
  if (!YAML_FLOAT_PATTERN$1.test(source))
    return NOT_RESOLVED;
  let value = source.toLowerCase();
  const sign = value[0] === "-" ? -1 : 1;
  if ("+-".includes(value[0]))
    value = value.slice(1);
  if (value === ".inf")
    return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  if (value === ".nan")
    return NaN;
  const result = sign * parseFloat(value);
  if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN$1.test(source))
    return result;
  return NOT_RESOLVED;
}
__name(resolveYamlFloat$2, "resolveYamlFloat$2");
function representYamlFloat$2(object) {
  if (isNaN(object))
    return ".nan";
  if (object === Number.POSITIVE_INFINITY)
    return ".inf";
  if (object === Number.NEGATIVE_INFINITY)
    return "-.inf";
  if (Object.is(object, -0))
    return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
__name(representYamlFloat$2, "representYamlFloat$2");
var floatCoreTag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ".",
    ..."0123456789"
  ],
  resolve: resolveYamlFloat$2,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat$2
});
var YAML_FLOAT_IMPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^-?(?:0|[1-9][0-9]*)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$");
var YAML_FLOAT_EXPLICIT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?[0-9]+(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|[-+]?\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function resolveYamlFloat$1(source, isExplicit) {
  if (isExplicit) {
    if (!YAML_FLOAT_EXPLICIT_PATTERN.test(source))
      return NOT_RESOLVED;
    let value = source.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".includes(value[0]))
      value = value.slice(1);
    if (value === ".inf")
      return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    if (value === ".nan")
      return NaN;
    const result2 = sign * parseFloat(value);
    return Number.isFinite(result2) ? result2 : NOT_RESOLVED;
  }
  if (!YAML_FLOAT_IMPLICIT_PATTERN.test(source))
    return NOT_RESOLVED;
  const result = Number(source);
  if (Number.isFinite(result))
    return result;
  return NOT_RESOLVED;
}
__name(resolveYamlFloat$1, "resolveYamlFloat$1");
function representYamlFloat$1(object) {
  if (isNaN(object))
    return ".nan";
  if (object === Number.POSITIVE_INFINITY)
    return ".inf";
  if (object === Number.NEGATIVE_INFINITY)
    return "-.inf";
  if (Object.is(object, -0))
    return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
__name(representYamlFloat$1, "representYamlFloat$1");
var floatJsonTag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: ["-", ..."0123456789"],
  resolve: resolveYamlFloat$1,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat$1
});
var YAML_FLOAT_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?(?:(?:[0-9][0-9_]*)?\\.[0-9_]*)(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\\.[0-9_]*|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
var YAML_FLOAT_SPECIAL_PATTERN = /* @__PURE__ */ new RegExp("^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$");
function resolveYamlFloat(source) {
  if (!YAML_FLOAT_PATTERN.test(source))
    return NOT_RESOLVED;
  let value = source.toLowerCase().replace(/_/g, "");
  const sign = value[0] === "-" ? -1 : 1;
  if ("+-".includes(value[0]))
    value = value.slice(1);
  if (value === ".inf")
    return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  if (value === ".nan")
    return NaN;
  let result = 0;
  if (value.includes(":")) {
    for (const part of value.split(":"))
      result = result * 60 + Number(part);
    result *= sign;
  } else
    result = sign * parseFloat(value);
  if (Number.isFinite(result) || YAML_FLOAT_SPECIAL_PATTERN.test(source))
    return result;
  return NOT_RESOLVED;
}
__name(resolveYamlFloat, "resolveYamlFloat");
function representYamlFloat(object) {
  if (isNaN(object))
    return ".nan";
  if (object === Number.POSITIVE_INFINITY)
    return ".inf";
  if (object === Number.NEGATIVE_INFINITY)
    return "-.inf";
  if (Object.is(object, -0))
    return "-0.0";
  const result = object.toString(10);
  return /^[-+]?[0-9]+e/.test(result) ? result.replace("e", ".e") : result;
}
__name(representYamlFloat, "representYamlFloat");
var floatYaml11Tag = defineScalarTag("tag:yaml.org,2002:float", {
  implicit: true,
  implicitFirstChars: [
    "-",
    "+",
    ".",
    ..."0123456789"
  ],
  resolve: resolveYamlFloat,
  identify: (object) => typeof object === "number" && (!Number.isInteger(object) || Object.is(object, -0) || object.toString(10).indexOf("e") >= 0),
  represent: representYamlFloat
});
var mergeTag = defineScalarTag("tag:yaml.org,2002:merge", {
  implicit: true,
  implicitFirstChars: ["<"],
  resolve: (source, isExplicit) => {
    if (source === "<<" || isExplicit && source === "")
      return "<<";
    return NOT_RESOLVED;
  },
  identify: () => false
});
var BASE64_PATTERN = /^[A-Za-z0-9+/]*={0,2}$/;
function resolveYamlBinary(source) {
  const input = source.replace(/\s/g, "");
  if (input.length % 4 !== 0 || !BASE64_PATTERN.test(input))
    return NOT_RESOLVED;
  const binary = atob(input);
  const result = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++)
    result[index] = binary.charCodeAt(index);
  return result;
}
__name(resolveYamlBinary, "resolveYamlBinary");
function representYamlBinary(object) {
  let binary = "";
  for (let index = 0; index < object.length; index++)
    binary += String.fromCharCode(object[index]);
  return btoa(binary);
}
__name(representYamlBinary, "representYamlBinary");
var binaryTag = defineScalarTag("tag:yaml.org,2002:binary", {
  resolve: resolveYamlBinary,
  identify: (object) => Object.prototype.toString.call(object) === "[object Uint8Array]",
  represent: representYamlBinary
});
var YAML_DATE_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$");
var YAML_TIMESTAMP_REGEXP = /* @__PURE__ */ new RegExp("^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$");
function makeUtcDate(year, month, day, hour = 0, minute = 0, second = 0, fraction = 0) {
  const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
  date.setUTCFullYear(year, month, day);
  return date;
}
__name(makeUtcDate, "makeUtcDate");
function resolveYamlTimestamp(source) {
  let match = YAML_DATE_REGEXP.exec(source);
  if (match === null)
    match = YAML_TIMESTAMP_REGEXP.exec(source);
  if (match === null)
    return NOT_RESOLVED;
  const year = +match[1];
  const month = +match[2] - 1;
  const day = +match[3];
  if (!match[4]) {
    const date2 = makeUtcDate(year, month, day);
    if (date2.getUTCFullYear() !== year || date2.getUTCMonth() !== month || date2.getUTCDate() !== day)
      return NOT_RESOLVED;
    return date2;
  }
  const hour = +match[4];
  const minute = +match[5];
  const second = +match[6];
  let fraction = 0;
  if (hour > 23 || minute > 59 || second > 59)
    return NOT_RESOLVED;
  if (match[7]) {
    let value = match[7].slice(0, 3);
    while (value.length < 3)
      value += "0";
    fraction = +value;
  }
  const date = makeUtcDate(year, month, day, hour, minute, second, fraction);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day)
    return NOT_RESOLVED;
  if (match[9]) {
    const offsetHour = +match[10];
    const offsetMinute = +(match[11] || 0);
    if (offsetHour > 23 || offsetMinute > 59)
      return NOT_RESOLVED;
    const offset = (offsetHour * 60 + offsetMinute) * 6e4;
    date.setTime(date.getTime() - (match[9] === "-" ? -offset : offset));
  }
  return date;
}
__name(resolveYamlTimestamp, "resolveYamlTimestamp");
var timestampTag = defineScalarTag("tag:yaml.org,2002:timestamp", {
  implicit: true,
  implicitFirstChars: [..."0123456789"],
  resolve: resolveYamlTimestamp,
  identify: (object) => object instanceof Date,
  represent: (object) => object.toISOString()
});
var seqTag = defineSequenceTag("tag:yaml.org,2002:seq", {
  create: () => [],
  addItem: (container, item) => {
    container.push(item);
  },
  identify: Array.isArray
});
function isPlainObject(data2) {
  if (data2 === null || typeof data2 !== "object" || Array.isArray(data2))
    return false;
  const prototype = Object.getPrototypeOf(data2);
  return prototype === null || prototype === Object.prototype;
}
__name(isPlainObject, "isPlainObject");
function pick(object, keys) {
  const result = {};
  for (const key of keys)
    if (object[key] !== void 0)
      result[key] = object[key];
  return result;
}
__name(pick, "pick");
var omapTag = defineSequenceTag("tag:yaml.org,2002:omap", {
  create: () => ({
    list: [],
    seen: /* @__PURE__ */ new Set()
  }),
  addItem: (carrier, item) => {
    let key;
    if (item instanceof Map) {
      if (item.size !== 1)
        return "cannot resolve an ordered map item";
      key = item.keys().next().value;
    } else if (isPlainObject(item)) {
      const itemKeys = Object.keys(item);
      if (itemKeys.length !== 1)
        return "cannot resolve an ordered map item";
      key = itemKeys[0];
    } else
      return "cannot resolve an ordered map item";
    if (carrier.seen.has(key))
      return "duplicate key in ordered map";
    carrier.seen.add(key);
    carrier.list.push(item);
    return "";
  },
  finalize: (carrier) => carrier.list,
  identify: () => false
});
var pairsTag = defineSequenceTag("tag:yaml.org,2002:pairs", {
  create: () => [],
  addItem: (container, item) => {
    if (item instanceof Map) {
      if (item.size !== 1)
        return "cannot resolve a pairs item";
      container.push(item.entries().next().value);
      return "";
    }
    if (Object.prototype.toString.call(item) !== "[object Object]")
      return "cannot resolve a pairs item";
    const object = item;
    const keys = Object.keys(object);
    if (keys.length !== 1)
      return "cannot resolve a pairs item";
    container.push([keys[0], object[keys[0]]]);
    return "";
  },
  identify: () => false
});
var mapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => ({}),
  identify: isPlainObject,
  represent: (o) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of Object.keys(o))
      map.set(key, o[key]);
    return map;
  },
  addPair: (container, key, value) => {
    if (key !== null && typeof key === "object")
      return "object-based map does not support complex keys";
    const normalizedKey = String(key);
    if (normalizedKey === "__proto__")
      Object.defineProperty(container, normalizedKey, {
        value,
        enumerable: true,
        configurable: true,
        writable: true
      });
    else
      container[normalizedKey] = value;
    return "";
  },
  has: (container, key) => {
    if (key !== null && typeof key === "object")
      return false;
    return Object.prototype.hasOwnProperty.call(container, String(key));
  },
  keys: (container) => Object.keys(container),
  get: (container, key) => {
    const normalizedKey = String(key);
    if (!Object.prototype.hasOwnProperty.call(container, normalizedKey))
      return null;
    return container[normalizedKey];
  }
});
var setTag = defineMappingTag("tag:yaml.org,2002:set", {
  create: () => /* @__PURE__ */ new Set(),
  identify: (data2) => data2 instanceof Set,
  represent: (data2) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of data2)
      map.set(key, null);
    return map;
  },
  addPair: (container, key, value) => {
    if (value !== null)
      return "cannot resolve a set item";
    container.add(key);
    return "";
  },
  has: (container, key) => container.has(key),
  keys: (container) => container.keys(),
  get: () => null
});
function createTagDefinitionMap() {
  return {
    scalar: /* @__PURE__ */ Object.create(null),
    sequence: /* @__PURE__ */ Object.create(null),
    mapping: /* @__PURE__ */ Object.create(null)
  };
}
__name(createTagDefinitionMap, "createTagDefinitionMap");
function createTagDefinitionListMap() {
  return {
    scalar: [],
    sequence: [],
    mapping: []
  };
}
__name(createTagDefinitionListMap, "createTagDefinitionListMap");
function compileTags(tags) {
  const result = [];
  for (const tag of tags) {
    let index = result.length;
    for (let previousIndex = 0; previousIndex < result.length; previousIndex++) {
      const previous = result[previousIndex];
      if (previous.nodeKind === tag.nodeKind && previous.tagName === tag.tagName && previous.matchByTagPrefix === tag.matchByTagPrefix) {
        index = previousIndex;
        break;
      }
    }
    result[index] = tag;
  }
  return result;
}
__name(compileTags, "compileTags");
var Schema = /* @__PURE__ */ __name(class Schema2 {
  tags;
  /** @internal */
  implicitScalarTags;
  /**
  * Dispatch implicit scalar resolvers by `source.charAt(0)`. Each bucket holds
  * the resolvers that may match that key, in schema order; a key absent from
  * the map uses
  * {@link Schema.implicitScalarAnyFirstChar}
  * (resolvers that declared no first-char constraint, so they apply to any
  * first character).
  */
  implicitScalarByFirstChar;
  implicitScalarAnyFirstChar;
  /**
  * The default scalar tag (`!!str`), resolved once so the composer's fallback
  * for unresolved plain scalars avoids a keyed lookup per scalar.
  *
  * @internal
  */
  defaultScalarTag;
  /**
  * The default container tags (`!!seq` / `!!map`), used by the dumper: when a
  * value is identified by its default tag, the tag is implicit and not
  * printed. Undefined if the schema does not define them (then such values
  * can't be dumped).
  *
  * @internal
  */
  defaultSequenceTag;
  /** @internal */
  defaultMappingTag;
  exact;
  prefix;
  constructor(tags) {
    const compiledTags = compileTags(tags);
    const implicitScalarTags = [];
    const exact = createTagDefinitionMap();
    const prefix = createTagDefinitionListMap();
    for (const tag of compiledTags) {
      if (tag.nodeKind === "scalar" && tag.implicit) {
        if (tag.matchByTagPrefix)
          throw new Error("Implicit scalar tags cannot match by tag prefix");
        implicitScalarTags.push(tag);
      }
      switch (tag.nodeKind) {
        case "scalar":
          if (tag.matchByTagPrefix)
            prefix.scalar.push(tag);
          else
            exact.scalar[tag.tagName] = tag;
          break;
        case "sequence":
          if (tag.matchByTagPrefix)
            prefix.sequence.push(tag);
          else
            exact.sequence[tag.tagName] = tag;
          break;
        case "mapping":
          if (tag.matchByTagPrefix)
            prefix.mapping.push(tag);
          else
            exact.mapping[tag.tagName] = tag;
      }
    }
    const implicitScalarAnyFirstChar = implicitScalarTags.filter((tag) => tag.implicitFirstChars === null);
    const keys = /* @__PURE__ */ new Set();
    for (const tag of implicitScalarTags)
      if (tag.implicitFirstChars !== null)
        for (const key of tag.implicitFirstChars)
          keys.add(key);
    const implicitScalarByFirstChar = /* @__PURE__ */ new Map();
    for (const key of keys)
      implicitScalarByFirstChar.set(key, implicitScalarTags.filter((tag) => tag.implicitFirstChars === null || tag.implicitFirstChars.indexOf(key) !== -1));
    const defaultScalarTag = exact.scalar["tag:yaml.org,2002:str"];
    if (!defaultScalarTag)
      throw new Error("schema does not define the default scalar tag (tag:yaml.org,2002:str)");
    this.tags = compiledTags;
    this.implicitScalarTags = implicitScalarTags;
    this.implicitScalarByFirstChar = implicitScalarByFirstChar;
    this.implicitScalarAnyFirstChar = implicitScalarAnyFirstChar;
    this.defaultScalarTag = defaultScalarTag;
    this.defaultSequenceTag = exact.sequence["tag:yaml.org,2002:seq"];
    this.defaultMappingTag = exact.mapping["tag:yaml.org,2002:map"];
    this.exact = exact;
    this.prefix = prefix;
  }
  /** @internal */
  lookupScalarTag(tagName) {
    const exactTag = this.exact.scalar[tagName];
    if (exactTag)
      return exactTag;
    for (const tag of this.prefix.scalar)
      if (tagName.startsWith(tag.tagName))
        return tag;
  }
  /** @internal */
  lookupSequenceTag(tagName) {
    const exactTag = this.exact.sequence[tagName];
    if (exactTag)
      return exactTag;
    for (const tag of this.prefix.sequence)
      if (tagName.startsWith(tag.tagName))
        return tag;
  }
  /** @internal */
  lookupMappingTag(tagName) {
    const exactTag = this.exact.mapping[tagName];
    if (exactTag)
      return exactTag;
    for (const tag of this.prefix.mapping)
      if (tagName.startsWith(tag.tagName))
        return tag;
  }
  /** @internal */
  resolveImplicitScalarTag(source) {
    const candidates = this.implicitScalarByFirstChar.get(source.charAt(0)) ?? this.implicitScalarAnyFirstChar;
    for (const tag2 of candidates) {
      const value = tag2.resolve(source, false, tag2.tagName);
      if (value !== NOT_RESOLVED)
        return {
          value,
          tag: tag2
        };
    }
    const tag = this.defaultScalarTag;
    return {
      value: tag.resolve(source, false, tag.tagName),
      tag
    };
  }
  /**
  * Creates a new schema with the specified tags added. If a tag already
  * exists, it is replaced by the specified tag.
  *
  * @example
  *
  * ```javascript
  * import { CORE_SCHEMA, mergeTag, realMapTag } from 'js-yaml'
  *
  * const schema = CORE_SCHEMA.withTags(mergeTag, realMapTag)
  * ```
  */
  withTags(...tags) {
    let flatTags = [];
    for (const tag of tags)
      flatTags = flatTags.concat(tag);
    return new Schema2([...this.tags, ...flatTags]);
  }
}, "Schema");
var FAILSAFE_SCHEMA = new Schema([
  strTag,
  seqTag,
  mapTag
]);
var JSON_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullJsonTag,
  boolJsonTag,
  intJsonTag,
  floatJsonTag
]);
var CORE_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullCoreTag,
  boolCoreTag,
  intCoreTag,
  floatCoreTag
]);
var YAML11_SCHEMA = new Schema([
  ...FAILSAFE_SCHEMA.tags,
  nullYaml11Tag,
  boolYaml11Tag,
  intYaml11Tag,
  floatYaml11Tag,
  timestampTag,
  mergeTag,
  binaryTag,
  omapTag,
  pairsTag,
  setTag
]);
var DUMP_SCHEMA = YAML11_SCHEMA.withTags({
  ...intYaml11Tag,
  resolve: (source, isExplicit, tagName) => {
    const result = intYaml11Tag.resolve(source, isExplicit, tagName);
    return result === NOT_RESOLVED ? intCoreTag.resolve(source, isExplicit, tagName) : result;
  }
}, {
  ...floatYaml11Tag,
  resolve: (source, isExplicit, tagName) => {
    const result = floatYaml11Tag.resolve(source, isExplicit, tagName);
    return result === NOT_RESOLVED ? floatCoreTag.resolve(source, isExplicit, tagName) : result;
  }
});
var realMapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => /* @__PURE__ */ new Map(),
  addPair: (container, key, value) => {
    container.set(key, value);
    return "";
  },
  has: (container, key) => container.has(key),
  keys: (container) => container.keys(),
  get: (container, key) => container.get(key),
  identify: (data2) => data2 instanceof Map || isPlainObject(data2),
  represent: (data2) => {
    if (data2 instanceof Map)
      return data2;
    const map = /* @__PURE__ */ new Map();
    const obj = data2;
    for (const key of Object.keys(obj))
      map.set(key, obj[key]);
    return map;
  }
});
function normalizeKey(key) {
  if (Array.isArray(key)) {
    const array = Array.prototype.slice.call(key);
    for (let index = 0; index < array.length; index++) {
      if (Array.isArray(array[index]))
        return null;
      if (typeof array[index] === "object" && Object.prototype.toString.call(array[index]) === "[object Object]")
        array[index] = "[object Object]";
    }
    return String(array);
  }
  if (typeof key === "object" && Object.prototype.toString.call(key) === "[object Object]")
    return "[object Object]";
  return String(key);
}
__name(normalizeKey, "normalizeKey");
var legacyMapTag = defineMappingTag("tag:yaml.org,2002:map", {
  create: () => ({}),
  identify: isPlainObject,
  represent: (o) => {
    const map = /* @__PURE__ */ new Map();
    for (const key of Object.keys(o))
      map.set(key, o[key]);
    return map;
  },
  addPair: (container, key, value) => {
    const normalizedKey = normalizeKey(key);
    if (normalizedKey === null)
      return "nested arrays are not supported inside keys";
    if (normalizedKey === "__proto__")
      Object.defineProperty(container, normalizedKey, {
        value,
        enumerable: true,
        configurable: true,
        writable: true
      });
    else
      container[normalizedKey] = value;
    return "";
  },
  has: (container, key) => {
    const normalizedKey = normalizeKey(key);
    return normalizedKey !== null && Object.prototype.hasOwnProperty.call(container, normalizedKey);
  },
  keys: (container) => Object.keys(container),
  get: (container, key) => {
    const normalizedKey = String(key);
    if (!Object.prototype.hasOwnProperty.call(container, normalizedKey))
      return null;
    return container[normalizedKey];
  }
});
var DEFAULT_SNIPPET_OPTIONS = {
  maxLength: 79,
  indent: 1,
  linesBefore: 3,
  linesAfter: 2
};
function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
  let head = "";
  let tail = "";
  const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
  if (position - lineStart > maxHalfLength) {
    head = " ... ";
    lineStart = position - maxHalfLength + head.length;
  }
  if (lineEnd - position > maxHalfLength) {
    tail = " ...";
    lineEnd = position + maxHalfLength - tail.length;
  }
  return {
    str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
    pos: position - lineStart + head.length
  };
}
__name(getLine, "getLine");
function padStart(string, max) {
  return " ".repeat(Math.max(max - string.length, 0)) + string;
}
__name(padStart, "padStart");
function makeSnippet(mark, options) {
  if (!mark.buffer)
    return null;
  const opts = {
    ...DEFAULT_SNIPPET_OPTIONS,
    ...options
  };
  const re = /\r?\n|\r|\0/g;
  const lineStarts = [0];
  const lineEnds = [];
  let match;
  let foundLineNo = -1;
  while (match = re.exec(mark.buffer)) {
    lineEnds.push(match.index);
    lineStarts.push(match.index + match[0].length);
    if (mark.position <= match.index && foundLineNo < 0)
      foundLineNo = lineStarts.length - 2;
  }
  if (foundLineNo < 0)
    foundLineNo = lineStarts.length - 1;
  let result = "";
  const lineNoLength = Math.min(mark.line + opts.linesAfter, lineEnds.length).toString().length;
  const maxLineLength = opts.maxLength - (opts.indent + lineNoLength + 3);
  for (let i = 1; i <= opts.linesBefore; i++) {
    if (foundLineNo - i < 0)
      break;
    const line2 = getLine(mark.buffer, lineStarts[foundLineNo - i], lineEnds[foundLineNo - i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]), maxLineLength);
    result = `${" ".repeat(opts.indent)}${padStart((mark.line - i + 1).toString(), lineNoLength)} | ${line2.str}
${result}`;
  }
  const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
  result += `${" ".repeat(opts.indent)}${padStart((mark.line + 1).toString(), lineNoLength)} | ${line.str}
`;
  result += `${"-".repeat(opts.indent + lineNoLength + 3 + line.pos)}^
`;
  for (let i = 1; i <= opts.linesAfter; i++) {
    if (foundLineNo + i >= lineEnds.length)
      break;
    const line2 = getLine(mark.buffer, lineStarts[foundLineNo + i], lineEnds[foundLineNo + i], mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]), maxLineLength);
    result += `${" ".repeat(opts.indent)}${padStart((mark.line + i + 1).toString(), lineNoLength)} | ${line2.str}
`;
  }
  return result.replace(/\n$/, "");
}
__name(makeSnippet, "makeSnippet");
function formatError(exception, compact) {
  let where = "";
  if (!exception.mark)
    return exception.reason;
  if (exception.mark.name)
    where += `in "${exception.mark.name}" `;
  where += `(${exception.mark.line + 1}:${exception.mark.column + 1})`;
  if (!compact && exception.mark.snippet)
    where += `

${exception.mark.snippet}`;
  return `${exception.reason} ${where}`;
}
__name(formatError, "formatError");
var YAMLException = /* @__PURE__ */ __name(class YAMLException2 extends Error {
  reason;
  mark;
  /**
  * Optional `mark` contains source snippet data. Usually, use
  * {@link YAMLException.throwAt} instead of passing it directly.
  */
  constructor(reason, mark) {
    super();
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace)
      Error.captureStackTrace(this, this.constructor);
  }
  /**
  * Returns the formatted error, omitting the source snippet in compact mode.
  */
  toString(compact) {
    return `${this.name}: ${formatError(this, compact)}`;
  }
  /**
  * Builds a YAMLException with a source snippet and throws it. `source` is
  * the raw input text; `position` is an offset into it.
  */
  static throwAt(source, position, message, filename = "") {
    let line = 0;
    let lineStart = 0;
    for (let index = 0; index < position; index++) {
      const ch = source.charCodeAt(index);
      if (ch === 10) {
        line++;
        lineStart = index + 1;
      } else if (ch === 13) {
        line++;
        if (source.charCodeAt(index + 1) === 10)
          index++;
        lineStart = index + 1;
      }
    }
    const mark = {
      name: filename,
      buffer: source,
      position,
      line,
      column: position - lineStart
    };
    mark.snippet = makeSnippet(mark);
    throw new YAMLException2(message, mark);
  }
}, "YAMLException");
var EVENT_ID = {
  DOCUMENT: 1,
  SEQUENCE: 2,
  MAPPING: 3,
  SCALAR: 4,
  ALIAS: 5,
  POP: 6
};
var SCALAR_STYLE = {
  PLAIN: 1,
  SINGLE_QUOTED: 2,
  DOUBLE_QUOTED: 3,
  LITERAL_BLOCK: 4,
  FOLDED_BLOCK: 5
};
var COLLECTION_STYLE = {
  BLOCK: 1,
  FLOW: 2
};
var CHOMPING_MODE = {
  CLIP: 1,
  STRIP: 2,
  KEEP: 3
};
var NO_RANGE$3 = -1;
function simpleEscapeSequence(c) {
  switch (c) {
    case 48:
      return "\0";
    case 97:
      return "\x07";
    case 98:
      return "\b";
    case 116:
      return "	";
    case 9:
      return "	";
    case 110:
      return "\n";
    case 118:
      return "\v";
    case 102:
      return "\f";
    case 114:
      return "\r";
    case 101:
      return "\x1B";
    case 32:
      return " ";
    case 34:
      return '"';
    case 47:
      return "/";
    case 92:
      return "\\";
    case 78:
      return "\x85";
    case 95:
      return "\xA0";
    case 76:
      return "\u2028";
    case 80:
      return "\u2029";
    default:
      return "";
  }
}
__name(simpleEscapeSequence, "simpleEscapeSequence");
var simpleEscapeCheck = new Array(256);
var simpleEscapeMap = new Array(256);
for (let i = 0; i < 256; i++) {
  simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
  simpleEscapeMap[i] = simpleEscapeSequence(i);
}
function charFromCodepoint(c) {
  if (c <= 65535)
    return String.fromCharCode(c);
  return String.fromCharCode((c - 65536 >> 10) + 55296, (c - 65536 & 1023) + 56320);
}
__name(charFromCodepoint, "charFromCodepoint");
function fromHexCode$1(c) {
  if (c >= 48 && c <= 57)
    return c - 48;
  return (c | 32) - 97 + 10;
}
__name(fromHexCode$1, "fromHexCode$1");
function escapedHexLen$1(c) {
  if (c === 120)
    return 2;
  if (c === 117)
    return 4;
  return 8;
}
__name(escapedHexLen$1, "escapedHexLen$1");
function skipFoldedBreaks(input, position, end) {
  let breaks = 0;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 10) {
      breaks++;
      position++;
    } else if (ch === 13) {
      breaks++;
      position++;
      if (input.charCodeAt(position) === 10)
        position++;
    } else if (ch === 32 || ch === 9)
      position++;
    else
      break;
  }
  return {
    position,
    breaks
  };
}
__name(skipFoldedBreaks, "skipFoldedBreaks");
function foldedBreaks(count) {
  if (count === 1)
    return " ";
  return "\n".repeat(count - 1);
}
__name(foldedBreaks, "foldedBreaks");
function getPlainValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9)
        captureEnd = position;
    }
  }
  return result + input.slice(captureStart, captureEnd);
}
__name(getPlainValue, "getPlainValue");
function getSingleQuotedValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 39) {
      result += input.slice(captureStart, position) + "'";
      position += 2;
      captureStart = captureEnd = position;
    } else if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9)
        captureEnd = position;
    }
  }
  return result + input.slice(captureStart, end);
}
__name(getSingleQuotedValue, "getSingleQuotedValue");
function getDoubleQuotedValue(input, start, end) {
  let result = "";
  let position = start;
  let captureStart = start;
  let captureEnd = start;
  while (position < end) {
    const ch = input.charCodeAt(position);
    if (ch === 92) {
      result += input.slice(captureStart, position);
      position++;
      const escaped = input.charCodeAt(position);
      if (escaped === 10 || escaped === 13)
        position = skipFoldedBreaks(input, position, end).position;
      else if (escaped < 256 && simpleEscapeCheck[escaped]) {
        result += simpleEscapeMap[escaped];
        position++;
      } else {
        let hexLength = escapedHexLen$1(escaped);
        let hexResult = 0;
        for (; hexLength > 0; hexLength--) {
          position++;
          const digit = fromHexCode$1(input.charCodeAt(position));
          hexResult = (hexResult << 4) + digit;
        }
        result += charFromCodepoint(hexResult);
        position++;
      }
      captureStart = captureEnd = position;
    } else if (ch === 10 || ch === 13) {
      result += input.slice(captureStart, captureEnd);
      const fold = skipFoldedBreaks(input, position, end);
      result += foldedBreaks(fold.breaks);
      position = captureStart = captureEnd = fold.position;
    } else {
      position++;
      if (ch !== 32 && ch !== 9)
        captureEnd = position;
    }
  }
  return result + input.slice(captureStart, end);
}
__name(getDoubleQuotedValue, "getDoubleQuotedValue");
function getBlockValue(input, start, end, indent, chomping, folded) {
  const textIndent = indent < 0 ? 0 : indent;
  const region = input.slice(start, end).replace(/\r\n?/g, "\n");
  const lines = region === "" ? [] : (region.endsWith("\n") ? region.slice(0, -1) : region).split("\n");
  let result = "";
  let didReadContent = false;
  let emptyLines = 0;
  let atMoreIndented = false;
  for (const line of lines) {
    let column = 0;
    while (column < textIndent && line.charCodeAt(column) === 32)
      column++;
    if (indent < 0 || column >= line.length) {
      emptyLines++;
      continue;
    }
    const content = line.slice(textIndent);
    const first = content.charCodeAt(0);
    if (folded) {
      if (first === 32 || first === 9) {
        atMoreIndented = true;
        result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
      } else if (atMoreIndented) {
        atMoreIndented = false;
        result += "\n".repeat(emptyLines + 1);
      } else if (emptyLines === 0) {
        if (didReadContent)
          result += " ";
      } else
        result += "\n".repeat(emptyLines);
    } else
      result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
    result += content;
    didReadContent = true;
    emptyLines = 0;
  }
  if (chomping === CHOMPING_MODE.KEEP)
    result += "\n".repeat(didReadContent ? 1 + emptyLines : emptyLines);
  else if (chomping !== CHOMPING_MODE.STRIP) {
    if (didReadContent)
      result += "\n";
  }
  return result;
}
__name(getBlockValue, "getBlockValue");
function getScalarValue(input, scalar) {
  if (scalar.valueStart === NO_RANGE$3)
    return "";
  const { valueStart, valueEnd } = scalar;
  if (scalar.fast)
    return input.slice(valueStart, valueEnd);
  switch (scalar.style) {
    case SCALAR_STYLE.SINGLE_QUOTED:
      return getSingleQuotedValue(input, valueStart, valueEnd);
    case SCALAR_STYLE.DOUBLE_QUOTED:
      return getDoubleQuotedValue(input, valueStart, valueEnd);
    case SCALAR_STYLE.LITERAL_BLOCK:
      return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, false);
    case SCALAR_STYLE.FOLDED_BLOCK:
      return getBlockValue(input, valueStart, valueEnd, scalar.indent, scalar.chomping, true);
    default:
      return getPlainValue(input, valueStart, valueEnd);
  }
}
__name(getScalarValue, "getScalarValue");
var DEFAULT_TAG_HANDLERS = Object.assign(/* @__PURE__ */ Object.create(null), {
  "!": "!",
  "!!": "tag:yaml.org,2002:"
});
var TAG_SUFFIX_CHARS = "-#;/?:@&=+$_.~*'()";
var TAG_URI_CHARS = TAG_SUFFIX_CHARS + "!,[]";
function tagPercentDecode(source) {
  let result = "";
  let index = 0;
  while (index < source.length) {
    if (source.charCodeAt(index) !== 37) {
      result += source[index++];
      continue;
    }
    let ch = parseInt(source.slice(index + 1, index + 3), 16);
    index += 3;
    if (ch >= 192) {
      let remaining = ch < 224 ? 1 : ch < 240 ? 2 : 3;
      ch &= (1 << 6 - remaining) - 1;
      while (remaining-- > 0) {
        ch = ch << 6 | parseInt(source.slice(index + 1, index + 3), 16) & 63;
        index += 3;
      }
    }
    if (ch < 65536)
      result += String.fromCharCode(ch);
    else {
      ch -= 65536;
      result += String.fromCharCode(55296 | ch >> 10, 56320 | ch & 1023);
    }
  }
  return result;
}
__name(tagPercentDecode, "tagPercentDecode");
function tagNameFull(rawTag, tagHandlers) {
  if (rawTag.startsWith("!<") && rawTag.endsWith(">"))
    return tagPercentDecode(rawTag.slice(2, -1));
  const handleEnd = rawTag.indexOf("!", 1);
  const handle = handleEnd === -1 ? "!" : rawTag.slice(0, handleEnd + 1);
  return tagPercentDecode(tagHandlers?.[handle] ?? DEFAULT_TAG_HANDLERS[handle] ?? handle) + tagPercentDecode(rawTag.slice(handle.length));
}
__name(tagNameFull, "tagNameFull");
var NO_RANGE$2 = -1;
var MERGE_TAG_NAME = "tag:yaml.org,2002:merge";
var DEFAULT_CONSTRUCTOR_OPTIONS = {
  filename: "",
  schema: CORE_SCHEMA,
  json: false,
  maxTotalMergeKeys: 1e4,
  maxAliases: -1
};
function eventPosition$1(event) {
  if ("tagStart" in event && event.tagStart !== NO_RANGE$2)
    return event.tagStart;
  if ("anchorStart" in event && event.anchorStart !== NO_RANGE$2)
    return event.anchorStart;
  if ("valueStart" in event && event.valueStart !== NO_RANGE$2)
    return event.valueStart;
  if ("start" in event)
    return event.start;
  return 0;
}
__name(eventPosition$1, "eventPosition$1");
function throwError$1(state, message) {
  YAMLException.throwAt(state.source, state.position, message, state.filename);
}
__name(throwError$1, "throwError$1");
function finalizeCollection(state, position, tag, carrier) {
  try {
    return tag.finalize(carrier);
  } catch (error) {
    if (error instanceof YAMLException)
      throw error;
    YAMLException.throwAt(state.source, position, error instanceof Error ? error.message : String(error), state.filename);
  }
}
__name(finalizeCollection, "finalizeCollection");
function constructScalar(state, event) {
  const source = getScalarValue(state.source, event);
  const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
  const strTag2 = state.schema.defaultScalarTag;
  if (rawTag !== "") {
    if (rawTag === "!")
      return {
        value: source,
        tag: strTag2
      };
    const tagName = tagNameFull(rawTag, state.tagHandlers);
    const scalarTag = state.schema.lookupScalarTag(tagName);
    if (scalarTag) {
      const result = scalarTag.resolve(source, true, tagName);
      if (result === NOT_RESOLVED)
        throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
      return {
        value: result,
        tag: scalarTag
      };
    }
    const collectionTagDef = state.schema.lookupMappingTag(tagName) ?? state.schema.lookupSequenceTag(tagName);
    if (collectionTagDef) {
      if (source !== "")
        throwError$1(state, `cannot resolve a node with !<${tagName}> explicit tag`);
      const carrier = collectionTagDef.create(tagName);
      return {
        value: collectionTagDef.carrierIsResult ? carrier : finalizeCollection(state, state.position, collectionTagDef, carrier),
        tag: collectionTagDef
      };
    }
    throwError$1(state, `unknown scalar tag !<${tagName}>`);
  }
  if (event.style === SCALAR_STYLE.PLAIN)
    return state.schema.resolveImplicitScalarTag(source);
  return {
    value: strTag2.resolve(source, false, strTag2.tagName),
    tag: strTag2
  };
}
__name(constructScalar, "constructScalar");
function collectionTagName(state, event, defaultTagName) {
  const rawTag = event.tagStart === NO_RANGE$2 ? "" : state.source.slice(event.tagStart, event.tagEnd);
  return rawTag === "" || rawTag === "!" ? defaultTagName : tagNameFull(rawTag, state.tagHandlers);
}
__name(collectionTagName, "collectionTagName");
function isMappingTag(tag) {
  return tag.nodeKind === "mapping";
}
__name(isMappingTag, "isMappingTag");
function chargeMergeWork(state) {
  state.totalMergeKeys++;
  if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys)
    throwError$1(state, `merge keys exceeded maxTotalMergeKeys (${state.maxTotalMergeKeys})`);
}
__name(chargeMergeWork, "chargeMergeWork");
function mergeKeys(state, frame, source, sourceTag) {
  chargeMergeWork(state);
  for (const sourceKey of sourceTag.keys(source)) {
    chargeMergeWork(state);
    if (frame.tag.has(frame.value, sourceKey))
      continue;
    const err = frame.tag.addPair(frame.value, sourceKey, sourceTag.get(source, sourceKey));
    if (err)
      throwError$1(state, err);
    frame.overridable ??= /* @__PURE__ */ new Set();
    frame.overridable.add(sourceKey);
  }
}
__name(mergeKeys, "mergeKeys");
function mergeSource(state, frame, source, sourceTag) {
  state.position = frame.keyPosition;
  if (isMappingTag(sourceTag))
    mergeKeys(state, frame, source, sourceTag);
  else if (sourceTag.nodeKind === "sequence" && Array.isArray(source)) {
    if (source.length > 100)
      throwError$1(state, "abnormal merge sequence size");
    for (const element of source) {
      const elementTag = state.nodeTags.get(element);
      if (!elementTag)
        throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
      mergeKeys(state, frame, element, elementTag);
    }
  } else
    throwError$1(state, "cannot merge mappings; the provided source object is unacceptable");
}
__name(mergeSource, "mergeSource");
function addMappingValue(state, frame, key, value, tag) {
  state.position = frame.keyPosition;
  if (frame.keyIsMerge) {
    mergeSource(state, frame, value, tag);
    return;
  }
  if (!state.json && frame.tag.has(frame.value, key) && !frame.overridable?.has(key))
    throwError$1(state, "duplicated mapping key");
  const err = frame.tag.addPair(frame.value, key, value);
  if (err)
    throwError$1(state, err);
  frame.overridable?.delete(key);
}
__name(addMappingValue, "addMappingValue");
function addValue(state, value, tag) {
  const frame = state.frames[state.frames.length - 1];
  if (frame.kind === "document") {
    frame.value = value;
    frame.hasValue = true;
  } else if (frame.kind === "sequence") {
    if (isMappingTag(tag))
      state.nodeTags.set(value, tag);
    const err = frame.tag.addItem(frame.value, value, frame.index++);
    if (err)
      throwError$1(state, err);
  } else if (frame.hasKey) {
    const key = frame.key;
    frame.key = void 0;
    frame.hasKey = false;
    addMappingValue(state, frame, key, value, tag);
  } else {
    frame.key = value;
    frame.keyPosition = state.position;
    frame.hasKey = true;
    frame.keyIsMerge = tag.tagName === MERGE_TAG_NAME;
  }
}
__name(addValue, "addValue");
function storeAnchor(state, event, value, tag, isValueFinal) {
  if (event.anchorStart !== NO_RANGE$2) {
    const anchor = {
      value,
      tag,
      isValueFinal
    };
    state.anchors.set(state.source.slice(event.anchorStart, event.anchorEnd), anchor);
    return anchor;
  }
  return null;
}
__name(storeAnchor, "storeAnchor");
function constructFromEvents(events, options) {
  const state = {
    ...DEFAULT_CONSTRUCTOR_OPTIONS,
    ...options,
    events,
    documents: [],
    eventIndex: 0,
    position: 0,
    frames: [],
    anchors: /* @__PURE__ */ new Map(),
    nodeTags: /* @__PURE__ */ new Map(),
    tagHandlers: /* @__PURE__ */ Object.create(null),
    totalMergeKeys: 0,
    aliasCount: 0
  };
  while (state.eventIndex < state.events.length) {
    const event = state.events[state.eventIndex++];
    state.position = eventPosition$1(event);
    switch (event.type) {
      case EVENT_ID.DOCUMENT:
        state.anchors = /* @__PURE__ */ new Map();
        state.nodeTags = /* @__PURE__ */ new Map();
        state.aliasCount = 0;
        state.tagHandlers = /* @__PURE__ */ Object.create(null);
        for (const directive of event.directives)
          if (directive.kind === "tag")
            state.tagHandlers[directive.handle] = directive.prefix;
        state.frames.push({
          kind: "document",
          position: state.position,
          value: void 0,
          hasValue: false
        });
        break;
      case EVENT_ID.SCALAR: {
        const { value, tag } = constructScalar(state, event);
        storeAnchor(state, event, value, tag, true);
        addValue(state, value, tag);
        break;
      }
      case EVENT_ID.SEQUENCE: {
        const tagName = collectionTagName(state, event, "tag:yaml.org,2002:seq");
        const tag = state.schema.lookupSequenceTag(tagName);
        if (!tag)
          throwError$1(state, `unknown sequence tag !<${tagName}>`);
        const value = tag.create(tagName);
        const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
        state.frames.push({
          kind: "sequence",
          position: state.position,
          value,
          tag,
          anchor,
          index: 0
        });
        break;
      }
      case EVENT_ID.MAPPING: {
        const tagName = collectionTagName(state, event, "tag:yaml.org,2002:map");
        const tag = state.schema.lookupMappingTag(tagName);
        if (!tag)
          throwError$1(state, `unknown mapping tag !<${tagName}>`);
        const value = tag.create(tagName);
        const anchor = storeAnchor(state, event, value, tag, tag.carrierIsResult);
        state.frames.push({
          kind: "mapping",
          position: state.position,
          value,
          tag,
          anchor,
          key: void 0,
          keyPosition: state.position,
          hasKey: false,
          keyIsMerge: false,
          overridable: null
        });
        break;
      }
      case EVENT_ID.ALIAS: {
        if (state.maxAliases !== -1 && ++state.aliasCount > state.maxAliases)
          throwError$1(state, `aliases exceeded maxAliases (${state.maxAliases})`);
        const name = state.source.slice(event.anchorStart, event.anchorEnd);
        const anchor = state.anchors.get(name);
        if (!anchor)
          throwError$1(state, `unidentified alias "${name}"`);
        if (!anchor.isValueFinal)
          throwError$1(state, `recursive alias "${name}" is not supported for tag ${anchor.tag.tagName} because it uses finalize()`);
        addValue(state, anchor.value, anchor.tag);
        break;
      }
      case EVENT_ID.POP: {
        const frame = state.frames.pop();
        if (frame.kind === "mapping" && frame.hasKey) {
          state.position = frame.keyPosition;
          throwError$1(state, "incomplete mapping pair in event stream");
        }
        if (frame.kind === "document")
          state.documents.push(frame.value);
        else {
          const value = frame.tag.carrierIsResult ? frame.value : finalizeCollection(state, frame.position, frame.tag, frame.value);
          if (frame.anchor) {
            frame.anchor.value = value;
            frame.anchor.isValueFinal = true;
          }
          addValue(state, value, frame.tag);
        }
        break;
      }
    }
  }
  return state.documents;
}
__name(constructFromEvents, "constructFromEvents");
var NO_RANGE$1 = -1;
var HAS_OWN = Object.prototype.hasOwnProperty;
var CONTEXT_FLOW_IN = 1;
var CONTEXT_FLOW_OUT = 2;
var CONTEXT_BLOCK_IN = 3;
var CONTEXT_BLOCK_OUT = 4;
var PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
var PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
var PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
var NS_URI_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$,_.!~*'()\[\]])`;
var NS_TAG_CHAR = String.raw`(?:%[0-9A-Fa-f]{2}|[0-9A-Za-z\-#;/?:@&=+$.~*'()_])`;
var PATTERN_TAG_URI = new RegExp(`^(?:${NS_URI_CHAR})*$`);
var PATTERN_TAG_SUFFIX = new RegExp(`^(?:${NS_TAG_CHAR})+$`);
var PATTERN_TAG_PREFIX = new RegExp(`^(?:!(?:${NS_URI_CHAR})*|${NS_TAG_CHAR}(?:${NS_URI_CHAR})*)$`);
var DEFAULT_PARSER_OPTIONS = {
  filename: "",
  maxDepth: 100
};
function addDocumentEvent(state, explicitStart, explicitEnd) {
  state.events.push({
    type: EVENT_ID.DOCUMENT,
    explicitStart,
    explicitEnd,
    directives: state.directives
  });
}
__name(addDocumentEvent, "addDocumentEvent");
function addSequenceEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
  state.events.push({
    type: EVENT_ID.SEQUENCE,
    start,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style
  });
}
__name(addSequenceEvent, "addSequenceEvent");
function addMappingEvent(state, start, anchorStart, anchorEnd, tagStart, tagEnd, style) {
  state.events.push({
    type: EVENT_ID.MAPPING,
    start,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style
  });
}
__name(addMappingEvent, "addMappingEvent");
function insertFlowPairMappingEvent(state, snapshot) {
  state.events.splice(snapshot.eventsLength, 0, {
    type: EVENT_ID.MAPPING,
    start: snapshot.position,
    anchorStart: NO_RANGE$1,
    anchorEnd: NO_RANGE$1,
    tagStart: NO_RANGE$1,
    tagEnd: NO_RANGE$1,
    style: COLLECTION_STYLE.FLOW
  });
}
__name(insertFlowPairMappingEvent, "insertFlowPairMappingEvent");
function addScalarEvent(state, valueStart, valueEnd, anchorStart, anchorEnd, tagStart, tagEnd, style, chomping = CHOMPING_MODE.CLIP, indent = -1, fast = false) {
  state.events.push({
    type: EVENT_ID.SCALAR,
    valueStart,
    valueEnd,
    anchorStart,
    anchorEnd,
    tagStart,
    tagEnd,
    style,
    chomping,
    indent,
    fast
  });
}
__name(addScalarEvent, "addScalarEvent");
function addAliasEvent(state, anchorStart, anchorEnd) {
  state.events.push({
    type: EVENT_ID.ALIAS,
    anchorStart,
    anchorEnd
  });
}
__name(addAliasEvent, "addAliasEvent");
function addPopEvent(state) {
  state.events.push({ type: EVENT_ID.POP });
}
__name(addPopEvent, "addPopEvent");
function addEmptyScalarEvent(state) {
  addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, NO_RANGE$1, SCALAR_STYLE.PLAIN);
}
__name(addEmptyScalarEvent, "addEmptyScalarEvent");
function emptyProperties() {
  return {
    anchorStart: NO_RANGE$1,
    anchorEnd: NO_RANGE$1,
    tagStart: NO_RANGE$1,
    tagEnd: NO_RANGE$1
  };
}
__name(emptyProperties, "emptyProperties");
function snapshotState(state) {
  return {
    position: state.position,
    line: state.line,
    lineStart: state.lineStart,
    lineIndent: state.lineIndent,
    firstTabInLine: state.firstTabInLine,
    eventsLength: state.events.length
  };
}
__name(snapshotState, "snapshotState");
function restoreState(state, snapshot) {
  state.position = snapshot.position;
  state.line = snapshot.line;
  state.lineStart = snapshot.lineStart;
  state.lineIndent = snapshot.lineIndent;
  state.firstTabInLine = snapshot.firstTabInLine;
  state.events.length = snapshot.eventsLength;
}
__name(restoreState, "restoreState");
function throwError(state, message) {
  YAMLException.throwAt(state.input.slice(0, state.length), state.position, message, state.filename);
}
__name(throwError, "throwError");
function isEol(c) {
  return c === 10 || c === 13;
}
__name(isEol, "isEol");
function isWhiteSpace(c) {
  return c === 9 || c === 32;
}
__name(isWhiteSpace, "isWhiteSpace");
function isWsOrEol(c) {
  return isWhiteSpace(c) || isEol(c);
}
__name(isWsOrEol, "isWsOrEol");
function isWsOrEolOrEnd(c) {
  return c === 0 || isWsOrEol(c);
}
__name(isWsOrEolOrEnd, "isWsOrEolOrEnd");
function isFlowIndicator(c) {
  return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
}
__name(isFlowIndicator, "isFlowIndicator");
function fromDecimalCode(c) {
  return c >= 48 && c <= 57 ? c - 48 : -1;
}
__name(fromDecimalCode, "fromDecimalCode");
function fromHexCode(c) {
  if (c >= 48 && c <= 57)
    return c - 48;
  const lc = c | 32;
  if (lc >= 97 && lc <= 102)
    return lc - 97 + 10;
  return -1;
}
__name(fromHexCode, "fromHexCode");
function escapedHexLen(c) {
  if (c === 120)
    return 2;
  if (c === 117)
    return 4;
  if (c === 85)
    return 8;
  return 0;
}
__name(escapedHexLen, "escapedHexLen");
function isSimpleEscape(c) {
  return c === 48 || c === 97 || c === 98 || c === 116 || c === 9 || c === 110 || c === 118 || c === 102 || c === 114 || c === 101 || c === 32 || c === 34 || c === 47 || c === 92 || c === 78 || c === 95 || c === 76 || c === 80;
}
__name(isSimpleEscape, "isSimpleEscape");
function consumeLineBreak(state) {
  if (state.input.charCodeAt(state.position) === 10)
    state.position++;
  else {
    state.position++;
    if (state.input.charCodeAt(state.position) === 10)
      state.position++;
  }
  state.line++;
  state.lineStart = state.position;
  state.lineIndent = 0;
  state.firstTabInLine = -1;
}
__name(consumeLineBreak, "consumeLineBreak");
function skipSeparationSpace(state, allowComments) {
  let lineBreaks = 0;
  let ch = state.input.charCodeAt(state.position);
  let hasSeparation = state.position === state.lineStart || isWsOrEol(state.input.charCodeAt(state.position - 1));
  while (ch !== 0) {
    while (isWhiteSpace(ch)) {
      hasSeparation = true;
      if (ch === 9 && state.firstTabInLine === -1)
        state.firstTabInLine = state.position;
      ch = state.input.charCodeAt(++state.position);
    }
    if (allowComments && hasSeparation && ch === 35)
      do
        ch = state.input.charCodeAt(++state.position);
      while (!isEol(ch) && ch !== 0);
    if (!isEol(ch))
      break;
    consumeLineBreak(state);
    lineBreaks++;
    hasSeparation = true;
    ch = state.input.charCodeAt(state.position);
    while (ch === 32) {
      state.lineIndent++;
      ch = state.input.charCodeAt(++state.position);
    }
  }
  return lineBreaks;
}
__name(skipSeparationSpace, "skipSeparationSpace");
function testDocumentSeparator(state, position = state.position) {
  const ch = state.input.charCodeAt(position);
  if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(position + 1) && ch === state.input.charCodeAt(position + 2)) {
    const following = state.input.charCodeAt(position + 3);
    return following === 0 || isWsOrEol(following);
  }
  return false;
}
__name(testDocumentSeparator, "testDocumentSeparator");
function skipByteOrderMark(state) {
  if (state.position === state.lineStart && state.input.charCodeAt(state.position) === 65279) {
    state.position++;
    state.lineStart = state.position;
  }
}
__name(skipByteOrderMark, "skipByteOrderMark");
function testDocumentBoundary(state) {
  if (state.position !== state.lineStart)
    return false;
  if (testDocumentSeparator(state))
    return true;
  if (state.input.charCodeAt(state.position) !== 65279)
    return false;
  const snapshot = snapshotState(state);
  skipByteOrderMark(state);
  skipSeparationSpace(state, true);
  const ch = state.input.charCodeAt(state.position);
  const result = state.position === state.lineStart && (ch === 37 || ch === 45 && testDocumentSeparator(state));
  restoreState(state, snapshot);
  return result;
}
__name(testDocumentBoundary, "testDocumentBoundary");
function skipUntilLineEnd(state) {
  let ch = state.input.charCodeAt(state.position);
  while (ch !== 0 && !isEol(ch))
    ch = state.input.charCodeAt(++state.position);
}
__name(skipUntilLineEnd, "skipUntilLineEnd");
function checkPrintable(state, start, end) {
  const match = PATTERN_NON_PRINTABLE.exec(state.input.slice(start, end));
  if (match !== null) {
    state.position = start + match.index + match[0].length - 1;
    throwError(state, "the stream contains non-printable characters");
  }
}
__name(checkPrintable, "checkPrintable");
function readTagProperty(state, props, inFlow) {
  if (state.input.charCodeAt(state.position) !== 33)
    return false;
  if (props.tagStart !== NO_RANGE$1)
    throwError(state, "duplication of a tag property");
  const start = state.position;
  let isVerbatim = false;
  let isNamed = false;
  let tagHandle = "!";
  let ch = state.input.charCodeAt(++state.position);
  if (ch === 60) {
    isVerbatim = true;
    ch = state.input.charCodeAt(++state.position);
  } else if (ch === 33) {
    isNamed = true;
    tagHandle = "!!";
    ch = state.input.charCodeAt(++state.position);
  }
  let suffixStart = state.position;
  let tagName;
  if (isVerbatim) {
    while (ch !== 0 && ch !== 62)
      ch = state.input.charCodeAt(++state.position);
    if (ch !== 62)
      throwError(state, "unexpected end of the stream within a verbatim tag");
    tagName = state.input.slice(suffixStart, state.position);
    state.position++;
  } else {
    while (ch !== 0 && !isWsOrEol(ch) && !(inFlow && isFlowIndicator(ch))) {
      if (ch === 33) {
        if (!isNamed) {
          tagHandle = state.input.slice(suffixStart - 1, state.position + 1);
          if (!PATTERN_TAG_HANDLE.test(tagHandle))
            throwError(state, "named tag handle cannot contain such characters");
          isNamed = true;
          suffixStart = state.position + 1;
        } else
          throwError(state, "tag suffix cannot contain exclamation marks");
      }
      ch = state.input.charCodeAt(++state.position);
    }
    tagName = state.input.slice(suffixStart, state.position);
    if (PATTERN_FLOW_INDICATORS.test(tagName))
      throwError(state, "tag suffix cannot contain flow indicator characters");
  }
  if (tagName && !(isVerbatim ? PATTERN_TAG_URI.test(tagName) : PATTERN_TAG_SUFFIX.test(tagName)))
    throwError(state, `tag name cannot contain such characters: ${tagName}`);
  if (!isVerbatim && tagHandle !== "!" && tagHandle !== "!!" && !HAS_OWN.call(state.tagHandlers, tagHandle))
    throwError(state, `undeclared tag handle "${tagHandle}"`);
  props.tagStart = start;
  props.tagEnd = state.position;
  return true;
}
__name(readTagProperty, "readTagProperty");
function readAnchorProperty(state, props) {
  if (state.input.charCodeAt(state.position) !== 38)
    return false;
  if (props.anchorStart !== NO_RANGE$1)
    throwError(state, "duplication of an anchor property");
  state.position++;
  const start = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position)))
    state.position++;
  if (state.position === start)
    throwError(state, "name of an anchor node must contain at least one character");
  props.anchorStart = start;
  props.anchorEnd = state.position;
  return true;
}
__name(readAnchorProperty, "readAnchorProperty");
function readAlias(state, props) {
  if (state.input.charCodeAt(state.position) !== 42)
    return false;
  if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1)
    throwError(state, "alias node should not have any properties");
  state.position++;
  const start = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)) && !isFlowIndicator(state.input.charCodeAt(state.position)))
    state.position++;
  if (state.position === start)
    throwError(state, "name of an alias node must contain at least one character");
  addAliasEvent(state, start, state.position);
  return true;
}
__name(readAlias, "readAlias");
function readFlowScalarBreak(state, nodeIndent) {
  skipSeparationSpace(state, false);
  if (state.lineIndent < nodeIndent)
    throwError(state, "deficient indentation");
}
__name(readFlowScalarBreak, "readFlowScalarBreak");
function readSingleQuotedScalar(state, nodeIndent, props) {
  if (state.input.charCodeAt(state.position) !== 39)
    return false;
  state.position++;
  const start = state.position;
  let simple = true;
  while (state.input.charCodeAt(state.position) !== 0) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 39) {
      if (state.input.charCodeAt(state.position + 1) === 39) {
        simple = false;
        state.position += 2;
        continue;
      }
      const end = state.position;
      state.position++;
      addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.SINGLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
      return true;
    }
    if (isEol(ch)) {
      simple = false;
      readFlowScalarBreak(state, nodeIndent);
    } else if (state.position === state.lineStart && testDocumentSeparator(state))
      throwError(state, "unexpected end of the document within a single quoted scalar");
    else if (ch !== 9 && ch < 32)
      throwError(state, "expected valid JSON character");
    else
      state.position++;
  }
  throwError(state, "unexpected end of the stream within a single quoted scalar");
}
__name(readSingleQuotedScalar, "readSingleQuotedScalar");
function readDoubleQuotedScalar(state, nodeIndent, props) {
  if (state.input.charCodeAt(state.position) !== 34)
    return false;
  state.position++;
  const start = state.position;
  let simple = true;
  while (state.input.charCodeAt(state.position) !== 0) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 34) {
      const end = state.position;
      state.position++;
      addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.DOUBLE_QUOTED, CHOMPING_MODE.CLIP, -1, simple);
      return true;
    }
    if (ch === 92) {
      simple = false;
      const escaped = state.input.charCodeAt(++state.position);
      if (isEol(escaped))
        readFlowScalarBreak(state, nodeIndent);
      else if (isSimpleEscape(escaped))
        state.position++;
      else {
        let hexLength = escapedHexLen(escaped);
        if (hexLength === 0)
          throwError(state, "unknown escape sequence");
        while (hexLength-- > 0) {
          state.position++;
          if (fromHexCode(state.input.charCodeAt(state.position)) < 0)
            throwError(state, "expected hexadecimal character");
        }
        state.position++;
      }
    } else if (isEol(ch)) {
      simple = false;
      readFlowScalarBreak(state, nodeIndent);
    } else if (state.position === state.lineStart && testDocumentSeparator(state))
      throwError(state, "unexpected end of the document within a double quoted scalar");
    else if (ch !== 9 && ch < 32)
      throwError(state, "expected valid JSON character");
    else
      state.position++;
  }
  throwError(state, "unexpected end of the stream within a double quoted scalar");
}
__name(readDoubleQuotedScalar, "readDoubleQuotedScalar");
function readBlockScalar(state, parentIndent, props) {
  const ch = state.input.charCodeAt(state.position);
  let chomping = CHOMPING_MODE.CLIP;
  let indent = -1;
  let detectedIndent = false;
  if (ch !== 124 && ch !== 62)
    return false;
  const style = ch === 124 ? SCALAR_STYLE.LITERAL_BLOCK : SCALAR_STYLE.FOLDED_BLOCK;
  state.position++;
  while (state.input.charCodeAt(state.position) !== 0) {
    const current = state.input.charCodeAt(state.position);
    const digit = fromDecimalCode(current);
    if (current === 43 || current === 45) {
      if (chomping !== CHOMPING_MODE.CLIP)
        throwError(state, "repeat of a chomping mode identifier");
      chomping = current === 43 ? CHOMPING_MODE.KEEP : CHOMPING_MODE.STRIP;
      state.position++;
    } else if (digit >= 0) {
      if (digit === 0)
        throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
      if (detectedIndent)
        throwError(state, "repeat of an indentation width identifier");
      indent = parentIndent + digit - 1;
      detectedIndent = true;
      state.position++;
    } else
      break;
  }
  let hadWhitespace = false;
  while (isWhiteSpace(state.input.charCodeAt(state.position))) {
    hadWhitespace = true;
    state.position++;
  }
  if (hadWhitespace && state.input.charCodeAt(state.position) === 35)
    skipUntilLineEnd(state);
  if (isEol(state.input.charCodeAt(state.position)))
    consumeLineBreak(state);
  else if (state.input.charCodeAt(state.position) !== 0)
    throwError(state, "a line break is expected");
  let contentIndent = detectedIndent ? indent : -1;
  let maxLeadingIndent = 0;
  const valueStart = state.position;
  let valueEnd = state.position;
  while (state.input.charCodeAt(state.position) !== 0) {
    const linePosition = state.position;
    let column = 0;
    while (state.input.charCodeAt(linePosition + column) === 32)
      column++;
    const first = state.input.charCodeAt(linePosition + column);
    if (first === 0) {
      if (contentIndent >= 0) {
        if (column > contentIndent)
          valueEnd = linePosition + column;
      } else if (column > 0)
        valueEnd = linePosition + column;
      break;
    }
    if (testDocumentBoundary(state))
      break;
    if (!detectedIndent && contentIndent === -1 && isEol(first))
      maxLeadingIndent = Math.max(maxLeadingIndent, column);
    if (!detectedIndent && contentIndent === -1 && !isEol(first)) {
      if (first === 9 && column < parentIndent) {
        state.position = linePosition + column;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (column >= parentIndent && column < maxLeadingIndent) {
        state.position = linePosition + column;
        throwError(state, "bad indentation of a mapping entry");
      }
    }
    if (contentIndent === -1 && first !== 0 && !isEol(first) && column < parentIndent) {
      state.lineIndent = column;
      state.position = linePosition + column;
      break;
    }
    if (!detectedIndent && first !== 0 && !isEol(first) && contentIndent === -1)
      contentIndent = column;
    const requiredIndent = contentIndent === -1 ? parentIndent + 1 : contentIndent;
    if (first !== 0 && !isEol(first) && column < requiredIndent) {
      state.lineIndent = column;
      state.position = linePosition + column;
      break;
    }
    skipUntilLineEnd(state);
    valueEnd = state.position;
    if (isEol(state.input.charCodeAt(state.position))) {
      consumeLineBreak(state);
      valueEnd = state.position;
    }
  }
  checkPrintable(state, valueStart, valueEnd);
  addScalarEvent(state, valueStart, valueEnd, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, style, chomping, contentIndent);
  return true;
}
__name(readBlockScalar, "readBlockScalar");
function canStartPlainScalar(state, nodeContext) {
  const ch = state.input.charCodeAt(state.position);
  const inFlow = nodeContext === CONTEXT_FLOW_IN;
  if (ch === 0 || isWsOrEol(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96 || isFlowIndicator(ch))
    return false;
  if (ch === 63 || ch === 45) {
    const following = state.input.charCodeAt(state.position + 1);
    if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following))
      return false;
  }
  return true;
}
__name(canStartPlainScalar, "canStartPlainScalar");
function readPlainScalar(state, nodeIndent, nodeContext, props) {
  if (!canStartPlainScalar(state, nodeContext))
    return false;
  const start = state.position;
  let end = state.position;
  let ch = state.input.charCodeAt(state.position);
  const inFlow = nodeContext === CONTEXT_FLOW_IN;
  let multiline = false;
  while (ch !== 0) {
    if (testDocumentBoundary(state))
      break;
    if (ch === 58) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEolOrEnd(following) || inFlow && isFlowIndicator(following))
        break;
    } else if (ch === 35) {
      if (isWsOrEol(state.input.charCodeAt(state.position - 1)))
        break;
    } else if (inFlow && isFlowIndicator(ch))
      break;
    else if (isEol(ch)) {
      const savedPosition = state.position;
      const savedLine = state.line;
      const savedLineStart = state.lineStart;
      const savedLineIndent = state.lineIndent;
      skipSeparationSpace(state, false);
      if (state.lineIndent >= nodeIndent) {
        multiline = true;
        ch = state.input.charCodeAt(state.position);
        continue;
      }
      state.position = savedPosition;
      state.line = savedLine;
      state.lineStart = savedLineStart;
      state.lineIndent = savedLineIndent;
      break;
    }
    if (!isWhiteSpace(ch))
      end = state.position + 1;
    ch = state.input.charCodeAt(++state.position);
  }
  if (end === start)
    return false;
  checkPrintable(state, start, end);
  addScalarEvent(state, start, end, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN, CHOMPING_MODE.CLIP, -1, !multiline);
  return true;
}
__name(readPlainScalar, "readPlainScalar");
function skipFlowSeparationSpace(state, nodeIndent) {
  const startLine = state.line;
  skipSeparationSpace(state, true);
  if (state.line > startLine && state.lineIndent < nodeIndent || state.firstTabInLine !== -1 && state.lineIndent < nodeIndent)
    throwError(state, "deficient indentation");
}
__name(skipFlowSeparationSpace, "skipFlowSeparationSpace");
function readFlowCollection(state, nodeIndent, props) {
  const ch = state.input.charCodeAt(state.position);
  const isMapping = ch === 123;
  const start = state.position;
  let readNext = true;
  if (ch !== 91 && ch !== 123)
    return false;
  const terminator = isMapping ? 125 : 93;
  if (isMapping)
    addMappingEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
  else
    addSequenceEvent(state, start, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.FLOW);
  state.position++;
  while (state.input.charCodeAt(state.position) !== 0) {
    skipFlowSeparationSpace(state, nodeIndent);
    let ch2 = state.input.charCodeAt(state.position);
    if (ch2 === terminator) {
      state.position++;
      addPopEvent(state);
      return true;
    } else if (!readNext)
      throwError(state, "missed comma between flow collection entries");
    else if (ch2 === 44)
      throwError(state, "expected the node content, but found ','");
    let isPair = false;
    let isExplicitPair = false;
    if (ch2 === 63 && isWsOrEol(state.input.charCodeAt(state.position + 1))) {
      isPair = isExplicitPair = true;
      state.position += 1;
      skipFlowSeparationSpace(state, nodeIndent);
    }
    const entryLine = state.line;
    const entryStart = snapshotState(state);
    const keyWasRead = parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
    skipFlowSeparationSpace(state, nodeIndent);
    ch2 = state.input.charCodeAt(state.position);
    if ((isMapping || isExplicitPair || state.line === entryLine) && ch2 === 58) {
      isPair = true;
      state.position++;
      skipFlowSeparationSpace(state, nodeIndent);
      if (!isMapping) {
        insertFlowPairMappingEvent(state, entryStart);
        if (!keyWasRead)
          addEmptyScalarEvent(state);
      } else if (!keyWasRead)
        addEmptyScalarEvent(state);
      if (!parseNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true))
        addEmptyScalarEvent(state);
      skipFlowSeparationSpace(state, nodeIndent);
      if (!isMapping)
        addPopEvent(state);
    } else if (isMapping && isPair) {
      if (!keyWasRead)
        addEmptyScalarEvent(state);
      addEmptyScalarEvent(state);
    } else if (isMapping)
      addEmptyScalarEvent(state);
    else if (isPair) {
      insertFlowPairMappingEvent(state, entryStart);
      if (!keyWasRead)
        addEmptyScalarEvent(state);
      addEmptyScalarEvent(state);
      addPopEvent(state);
    }
    ch2 = state.input.charCodeAt(state.position);
    if (ch2 === 44) {
      readNext = true;
      state.position++;
    } else
      readNext = false;
  }
  throwError(state, "unexpected end of the stream within a flow collection");
}
__name(readFlowCollection, "readFlowCollection");
function readBlockSequence(state, nodeIndent, props) {
  if (state.firstTabInLine !== -1 || state.input.charCodeAt(state.position) !== 45 || !isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1)))
    return false;
  addSequenceEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
  while (state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1))) {
    if (state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    const entryLine = state.line;
    state.position++;
    const hadBreak = skipSeparationSpace(state, true) > 0;
    if (state.firstTabInLine !== -1 && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1)))
      throwError(state, "bad indentation of a sequence entry");
    if (hadBreak && state.lineIndent <= nodeIndent)
      addEmptyScalarEvent(state);
    else
      parseNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
    skipSeparationSpace(state, true);
    if (state.lineIndent < nodeIndent || state.position >= state.length)
      break;
    if (state.lineIndent > nodeIndent)
      throwError(state, "bad indentation of a sequence entry");
    if (state.line === entryLine && state.input.charCodeAt(state.position) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 1)))
      throwError(state, "bad indentation of a sequence entry");
  }
  addPopEvent(state);
  return true;
}
__name(readBlockSequence, "readBlockSequence");
function readBlockMapping(state, nodeIndent, flowIndent, props) {
  let atExplicitKey = false;
  let detected = false;
  let mappingOpened = false;
  let pendingExplicitKey = false;
  if (state.firstTabInLine !== -1)
    return false;
  let ch = state.input.charCodeAt(state.position);
  while (ch !== 0) {
    if (!atExplicitKey && state.firstTabInLine !== -1) {
      state.position = state.firstTabInLine;
      throwError(state, "tab characters must not be used in indentation");
    }
    const following = state.input.charCodeAt(state.position + 1);
    const entryLine = state.line;
    if ((ch === 63 || ch === 58) && isWsOrEolOrEnd(following)) {
      if (!mappingOpened) {
        addMappingEvent(state, state.position, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, COLLECTION_STYLE.BLOCK);
        mappingOpened = true;
      }
      if (ch === 63) {
        if (atExplicitKey)
          addEmptyScalarEvent(state);
        detected = true;
        atExplicitKey = true;
      } else if (atExplicitKey)
        atExplicitKey = false;
      else {
        addEmptyScalarEvent(state);
        detected = true;
        atExplicitKey = false;
      }
      state.position += 1;
      pendingExplicitKey = true;
    } else {
      if (atExplicitKey) {
        addEmptyScalarEvent(state);
        atExplicitKey = false;
      }
      const beforeKey = snapshotState(state);
      if (!parseNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true))
        break;
      if (state.line === entryLine) {
        ch = state.input.charCodeAt(state.position);
        while (isWhiteSpace(ch))
          ch = state.input.charCodeAt(++state.position);
        if (ch === 58) {
          ch = state.input.charCodeAt(++state.position);
          if (!isWsOrEolOrEnd(ch))
            throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
          if (!mappingOpened) {
            state.events.splice(beforeKey.eventsLength, 0, {
              type: EVENT_ID.MAPPING,
              start: beforeKey.position,
              anchorStart: props.anchorStart,
              anchorEnd: props.anchorEnd,
              tagStart: props.tagStart,
              tagEnd: props.tagEnd,
              style: COLLECTION_STYLE.BLOCK
            });
            mappingOpened = true;
          }
          detected = true;
          atExplicitKey = false;
          pendingExplicitKey = false;
        } else if (detected)
          throwError(state, "expected ':' after a mapping key");
        else {
          if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
            restoreState(state, beforeKey);
            return false;
          }
          return true;
        }
      } else if (detected)
        throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
      else {
        if (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1) {
          restoreState(state, beforeKey);
          return false;
        }
        return true;
      }
    }
    if (parseNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, pendingExplicitKey))
      pendingExplicitKey = false;
    if (!atExplicitKey) {
      if (pendingExplicitKey) {
        addEmptyScalarEvent(state);
        pendingExplicitKey = false;
      }
    }
    skipSeparationSpace(state, true);
    ch = state.input.charCodeAt(state.position);
    if ((state.line === entryLine || state.lineIndent > nodeIndent) && ch !== 0)
      throwError(state, "bad indentation of a mapping entry");
    else if (state.lineIndent < nodeIndent)
      break;
  }
  if (!detected)
    return false;
  if (atExplicitKey)
    addEmptyScalarEvent(state);
  if (mappingOpened)
    addPopEvent(state);
  return true;
}
__name(readBlockMapping, "readBlockMapping");
function parseNode(state, parentIndent, nodeContext, allowToSeek, allowCompact, allowPropertyMapping = true) {
  if (state.depth >= state.maxDepth)
    throwError(state, `nesting exceeded maxDepth (${state.maxDepth})`);
  state.depth++;
  let indentStatus = 1;
  let atNewLine = false;
  let hasContent = false;
  let propertyStart = null;
  const props = emptyProperties();
  let allowBlockScalars = nodeContext === CONTEXT_BLOCK_OUT || nodeContext === CONTEXT_BLOCK_IN;
  let allowBlockCollections = allowBlockScalars;
  const allowBlockStyles = allowBlockScalars;
  if (allowToSeek && skipSeparationSpace(state, true)) {
    atNewLine = true;
    if (state.lineIndent > parentIndent)
      indentStatus = 1;
    else if (state.lineIndent === parentIndent)
      indentStatus = 0;
    else
      indentStatus = -1;
  }
  if (indentStatus === 1)
    while (true) {
      const ch = state.input.charCodeAt(state.position);
      const propertyState = snapshotState(state);
      if (atNewLine && indentStatus !== 1 && (ch === 33 || ch === 38))
        break;
      if (atNewLine && allowBlockStyles && (props.tagStart !== NO_RANGE$1 || props.anchorStart !== NO_RANGE$1) && (ch === 33 || ch === 38)) {
        const fallbackState = snapshotState(state);
        const flowIndent = parentIndent + 1;
        if (readBlockMapping(state, state.position - state.lineStart, flowIndent, props) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING) {
          state.depth--;
          return true;
        }
        restoreState(state, fallbackState);
      }
      if (atNewLine && (ch === 33 && props.tagStart !== NO_RANGE$1 || ch === 38 && props.anchorStart !== NO_RANGE$1))
        break;
      if (!readTagProperty(state, props, nodeContext === CONTEXT_FLOW_IN) && !readAnchorProperty(state, props))
        break;
      if (propertyStart === null)
        propertyStart = propertyState;
      if (skipSeparationSpace(state, true)) {
        atNewLine = true;
        allowBlockCollections = allowBlockStyles;
        if (state.lineIndent > parentIndent)
          indentStatus = 1;
        else if (state.lineIndent === parentIndent)
          indentStatus = 0;
        else
          indentStatus = -1;
      } else
        allowBlockCollections = false;
    }
  if (allowBlockCollections)
    allowBlockCollections = atNewLine || allowCompact;
  if (indentStatus === 1 || nodeContext === CONTEXT_BLOCK_OUT) {
    const flowIndent = nodeContext === CONTEXT_FLOW_IN || nodeContext === CONTEXT_FLOW_OUT ? parentIndent : parentIndent + 1;
    const blockIndent = state.position - state.lineStart;
    if (indentStatus === 1) {
      if (allowBlockCollections && (readBlockSequence(state, blockIndent, props) || readBlockMapping(state, blockIndent, flowIndent, props)) || readFlowCollection(state, flowIndent, props))
        hasContent = true;
      else {
        const ch = state.input.charCodeAt(state.position);
        if (propertyStart !== null && allowPropertyMapping && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62) {
          const fallbackState = snapshotState(state);
          const propertyIndent = propertyStart.position - propertyStart.lineStart;
          restoreState(state, propertyStart);
          if (readBlockMapping(state, propertyIndent, flowIndent, emptyProperties()) && state.events[fallbackState.eventsLength]?.type === EVENT_ID.MAPPING)
            hasContent = true;
          else
            restoreState(state, fallbackState);
        }
        if (!hasContent && (allowBlockScalars && readBlockScalar(state, flowIndent, props) || readSingleQuotedScalar(state, flowIndent, props) || readDoubleQuotedScalar(state, flowIndent, props) || readAlias(state, props) || readPlainScalar(state, flowIndent, nodeContext, props)))
          hasContent = true;
      }
    } else if (indentStatus === 0)
      hasContent = allowBlockCollections && readBlockSequence(state, blockIndent, props);
  }
  allowBlockScalars = allowBlockScalars && !hasContent;
  if (!hasContent && (props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1 || allowBlockScalars)) {
    addScalarEvent(state, NO_RANGE$1, NO_RANGE$1, props.anchorStart, props.anchorEnd, props.tagStart, props.tagEnd, SCALAR_STYLE.PLAIN);
    hasContent = true;
  }
  state.depth--;
  return hasContent || props.anchorStart !== NO_RANGE$1 || props.tagStart !== NO_RANGE$1;
}
__name(parseNode, "parseNode");
function readDirective(state) {
  if (state.lineIndent > 0 || state.input.charCodeAt(state.position) !== 37)
    return false;
  state.position++;
  const nameStart = state.position;
  while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)))
    state.position++;
  const name = state.input.slice(nameStart, state.position);
  const args = [];
  if (name.length === 0)
    throwError(state, "directive name must not be less than one character in length");
  while (state.input.charCodeAt(state.position) !== 0 && !isEol(state.input.charCodeAt(state.position))) {
    while (isWhiteSpace(state.input.charCodeAt(state.position)))
      state.position++;
    if (state.input.charCodeAt(state.position) === 35 || isEol(state.input.charCodeAt(state.position)) || state.input.charCodeAt(state.position) === 0)
      break;
    const start = state.position;
    while (state.input.charCodeAt(state.position) !== 0 && !isWsOrEol(state.input.charCodeAt(state.position)))
      state.position++;
    args.push(state.input.slice(start, state.position));
  }
  if (isEol(state.input.charCodeAt(state.position)))
    consumeLineBreak(state);
  if (name === "YAML") {
    if (state.directives.some((directive) => directive.kind === "yaml"))
      throwError(state, "duplication of %YAML directive");
    if (args.length !== 1)
      throwError(state, "YAML directive accepts exactly one argument");
    const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
    if (match === null)
      throwError(state, "ill-formed argument of the YAML directive");
    if (parseInt(match[1], 10) !== 1)
      throwError(state, "unacceptable YAML version of the document");
    state.directives.push({
      kind: "yaml",
      version: args[0]
    });
  } else if (name === "TAG") {
    if (args.length !== 2)
      throwError(state, "TAG directive accepts exactly two arguments");
    const [handle, prefix] = args;
    if (!PATTERN_TAG_HANDLE.test(handle))
      throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
    if (HAS_OWN.call(state.tagHandlers, handle))
      throwError(state, `there is a previously declared suffix for "${handle}" tag handle`);
    if (!PATTERN_TAG_PREFIX.test(prefix))
      throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
    state.tagHandlers[handle] = prefix;
    state.directives.push({
      kind: "tag",
      handle,
      prefix
    });
  }
  return true;
}
__name(readDirective, "readDirective");
function readDocument(state) {
  state.directives = [];
  state.tagHandlers = /* @__PURE__ */ Object.create(null);
  let hasDirectives = false;
  skipSeparationSpace(state, true);
  while (readDirective(state)) {
    hasDirectives = true;
    skipSeparationSpace(state, true);
  }
  let explicitStart = false;
  let explicitEnd = false;
  let allowCompact = true;
  if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45 && isWsOrEolOrEnd(state.input.charCodeAt(state.position + 3))) {
    explicitStart = true;
    const markerLine = state.line;
    state.position += 3;
    skipSeparationSpace(state, true);
    allowCompact = state.line > markerLine;
  } else if (hasDirectives)
    throwError(state, "directives end mark is expected");
  const documentEventIndex = state.events.length;
  if (!explicitStart && state.position === state.lineStart && state.input.charCodeAt(state.position) === 46 && testDocumentSeparator(state)) {
    state.position += 3;
    skipSeparationSpace(state, true);
    return;
  }
  addDocumentEvent(state, explicitStart, false);
  if (!parseNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, allowCompact, allowCompact))
    addEmptyScalarEvent(state);
  skipSeparationSpace(state, true);
  if (state.position === state.lineStart && testDocumentSeparator(state)) {
    explicitEnd = state.input.charCodeAt(state.position) === 46;
    if (explicitEnd) {
      const markerLine = state.line;
      state.position += 3;
      skipSeparationSpace(state, true);
      if (state.line === markerLine && state.position < state.length)
        throwError(state, "end of the stream or a document separator is expected");
    }
  }
  const documentEvent = state.events[documentEventIndex];
  if (documentEvent?.type === EVENT_ID.DOCUMENT)
    documentEvent.explicitEnd = explicitEnd;
  addPopEvent(state);
  if (!explicitEnd && state.position < state.length && !testDocumentBoundary(state))
    throwError(state, "end of the stream or a document separator is expected");
}
__name(readDocument, "readDocument");
function parseEvents(input, options) {
  const length = input.length;
  const state = {
    ...DEFAULT_PARSER_OPTIONS,
    ...options,
    input: `${input}\0`,
    length,
    position: 0,
    line: 0,
    lineStart: 0,
    lineIndent: 0,
    firstTabInLine: -1,
    depth: 0,
    directives: [],
    tagHandlers: /* @__PURE__ */ Object.create(null),
    events: []
  };
  const nullpos = input.indexOf("\0");
  if (nullpos !== -1)
    YAMLException.throwAt(input, nullpos, "null byte is not allowed in input", state.filename);
  while (state.position < state.length) {
    skipByteOrderMark(state);
    skipSeparationSpace(state, true);
    if (state.position >= state.length)
      break;
    const documentStart = state.position;
    readDocument(state);
    if (state.position === documentStart)
      throwError(state, "can not read a document");
  }
  return state.events;
}
__name(parseEvents, "parseEvents");
var DEFAULT_LOAD_OPTIONS = {
  ...DEFAULT_PARSER_OPTIONS,
  ...DEFAULT_CONSTRUCTOR_OPTIONS
};
function loadDocuments(input, options = {}) {
  const opts = {
    ...DEFAULT_LOAD_OPTIONS,
    ...options
  };
  const source = String(input);
  const PARSER_OPT_KEYS = Object.keys(DEFAULT_PARSER_OPTIONS);
  const CONSTRUCTOR_OPT_KEYS = Object.keys(DEFAULT_CONSTRUCTOR_OPTIONS);
  return constructFromEvents(parseEvents(source, pick(opts, PARSER_OPT_KEYS)), {
    ...pick(opts, CONSTRUCTOR_OPT_KEYS),
    source
  });
}
__name(loadDocuments, "loadDocuments");
function load(input, options) {
  const documents = loadDocuments(input, options);
  if (documents.length === 0)
    throw new YAMLException("expected a document, but the input is empty");
  if (documents.length === 1)
    return documents[0];
  throw new YAMLException("expected a single document in the stream, but found more");
}
__name(load, "load");
var INVALID = Symbol("INVALID");
var VISIT_BREAK = Symbol("visit:break");
var VISIT_SKIP = Symbol("visit:skip");
function hasBit(mask, bit) {
  return (mask & 1 << bit) !== 0;
}
__name(hasBit, "hasBit");
var DEFAULT_SCALAR_STYLE_RULES = {
  applyQuoteFlowKeysOption,
  doubleQuoteForInvisibles,
  doubleQuoteWhitespaceOnly,
  applyForceQuotesOption,
  tryLongOrMultilineAsBlock,
  quoteInvalidPlain,
  fallbackToDoubleQuoted
};
function _preferredQuotedStyle(layout) {
  if (layout.presenterOptions.quoteStyle === "single" && hasBit(layout.allowedStylesMask, SCALAR_STYLE.SINGLE_QUOTED))
    return SCALAR_STYLE.SINGLE_QUOTED;
  return SCALAR_STYLE.DOUBLE_QUOTED;
}
__name(_preferredQuotedStyle, "_preferredQuotedStyle");
function applyQuoteFlowKeysOption(layout) {
  if (!layout.presenterOptions.quoteFlowKeys)
    return;
  if (!layout.isKey || !layout.flowOnly || layout.style !== SCALAR_STYLE.PLAIN)
    return;
  layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
__name(applyQuoteFlowKeysOption, "applyQuoteFlowKeysOption");
function doubleQuoteForInvisibles(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && /[\t\x7F-\xA0\u2028\u2029\uFEFF\uFFFE\uFFFF]/.test(layout.node.value))
    layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
__name(doubleQuoteForInvisibles, "doubleQuoteForInvisibles");
function doubleQuoteWhitespaceOnly(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && /^\s+$/.test(layout.node.value))
    layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
__name(doubleQuoteWhitespaceOnly, "doubleQuoteWhitespaceOnly");
function applyForceQuotesOption(layout) {
  if (!layout.presenterOptions.forceQuotes)
    return;
  if (layout.isKey || layout.style !== SCALAR_STYLE.PLAIN)
    return;
  if (layout.node.tag !== layout.presenterOptions.schema.defaultScalarTag.tagName)
    return;
  layout.style = layout.node.value.includes("\n") ? SCALAR_STYLE.DOUBLE_QUOTED : _preferredQuotedStyle(layout);
}
__name(applyForceQuotesOption, "applyForceQuotesOption");
function tryLongOrMultilineAsBlock(layout) {
  if (layout.style !== SCALAR_STYLE.PLAIN || layout.isKey)
    return;
  const value = layout.node.value;
  const multiline = value.indexOf("\n") !== -1;
  if (!hasBit(layout.allowedStylesMask, SCALAR_STYLE.LITERAL_BLOCK)) {
    if (multiline)
      layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
    return;
  }
  const w = layout.presenterOptions.lineWidth;
  if (w === -1) {
    if (multiline)
      layout.style = SCALAR_STYLE.LITERAL_BLOCK;
    return;
  }
  const availableWidth = Math.max(Math.min(w, 40), w - layout.shiftOfContent);
  let position = 0;
  let shouldFold = false;
  while (position <= value.length) {
    let lineEnd = value.length;
    const nextLineBreak = value.indexOf("\n", position);
    if (nextLineBreak !== -1)
      lineEnd = nextLineBreak;
    const line = value.slice(position, lineEnd);
    if (line.length > availableWidth && line[0] !== " " && / [^ \t]/.test(line))
      shouldFold = true;
    if (nextLineBreak === -1)
      break;
    position = nextLineBreak + 1;
  }
  if (shouldFold)
    layout.style = SCALAR_STYLE.FOLDED_BLOCK;
  else if (multiline)
    layout.style = SCALAR_STYLE.LITERAL_BLOCK;
}
__name(tryLongOrMultilineAsBlock, "tryLongOrMultilineAsBlock");
function quoteInvalidPlain(layout) {
  if (layout.style === SCALAR_STYLE.PLAIN && !hasBit(layout.allowedStylesMask, SCALAR_STYLE.PLAIN))
    layout.style = _preferredQuotedStyle(layout);
}
__name(quoteInvalidPlain, "quoteInvalidPlain");
function fallbackToDoubleQuoted(layout) {
  if (!hasBit(layout.allowedStylesMask, layout.style))
    layout.style = SCALAR_STYLE.DOUBLE_QUOTED;
}
__name(fallbackToDoubleQuoted, "fallbackToDoubleQuoted");
var SRC_C_PRINTABLE = "[\\x09\\x0A\\x0D\\x20-\\x7E\\x85\\xA0-\\uD7FF\\uE000-\\uFFFD\\u{10000}-\\u{10FFFF}]";
var SRC_B_CHAR = "[\\n\\r]";
var SRC_C_BYTE_ORDER_MARK = "\\uFEFF";
var SRC_S_WHITE = "[ \\t]";
var SRC_NB_CHAR = `(?:(?!(?:${SRC_B_CHAR}|${SRC_C_BYTE_ORDER_MARK}))${SRC_C_PRINTABLE})`;
var SRC_NS_CHAR = `(?:(?!${SRC_S_WHITE})${SRC_NB_CHAR})`;
var SRC_NB_JSON = "[\\x09\\x20-\\uD7FF\\uE000-\\uFFFF\\u{10000}-\\u{10FFFF}]";
var SRC_C_INDICATOR = "[-?:,\\[\\]{}#&*!|>'\"%@`]";
var SRC_C_FLOW_INDICATOR = "[,\\[\\]{}]";
var SRC_NS_PLAIN_SAFE_FLOW_OUT = SRC_NS_CHAR;
var SRC_NS_PLAIN_SAFE_FLOW_IN = `(?:(?!${SRC_C_FLOW_INDICATOR})${SRC_NS_CHAR})`;
var SRC_NS_PLAIN_FIRST_FLOW_OUT = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))`;
var SRC_NS_PLAIN_FIRST_FLOW_IN = `(?:(?:(?!${SRC_C_INDICATOR})${SRC_NS_CHAR})|[?:-](?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))`;
var SRC_NS_PLAIN_CHAR_FLOW_OUT = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_OUT})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_OUT}))#*`;
var SRC_NS_PLAIN_CHAR_FLOW_IN = `(?:(?:(?![:#])${SRC_NS_PLAIN_SAFE_FLOW_IN})|:(?=${SRC_NS_PLAIN_SAFE_FLOW_IN}))#*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_OUT})*`;
var SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN = `(?:${SRC_S_WHITE}*${SRC_NS_PLAIN_CHAR_FLOW_IN})*`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_OUT = `${SRC_NS_PLAIN_FIRST_FLOW_OUT}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_NS_PLAIN_ONE_LINE_FLOW_IN = `${SRC_NS_PLAIN_FIRST_FLOW_IN}#*${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_OUT;
var SRC_NS_PLAIN_ONE_LINE_FLOW_KEY = SRC_NS_PLAIN_ONE_LINE_FLOW_IN;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_OUT}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_OUT}`;
var SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN = `\\n+${SRC_NS_PLAIN_CHAR_FLOW_IN}${SRC_NB_NS_PLAIN_IN_LINE_FLOW_IN}`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT = `${SRC_NS_PLAIN_ONE_LINE_FLOW_OUT}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_OUT})*`;
var SRC_NS_PLAIN_MULTI_LINE_FLOW_IN = `${SRC_NS_PLAIN_ONE_LINE_FLOW_IN}(?:${SRC_S_NS_PLAIN_NEXT_LINE_FLOW_IN})*`;
var NS_PLAIN_FLOW_OUT = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_OUT})$`, "u");
var NS_PLAIN_FLOW_IN = new RegExp(`^(?:${SRC_NS_PLAIN_MULTI_LINE_FLOW_IN})$`, "u");
var NS_PLAIN_BLOCK_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_BLOCK_KEY})$`, "u");
var NS_PLAIN_FLOW_KEY = new RegExp(`^(?:${SRC_NS_PLAIN_ONE_LINE_FLOW_KEY})$`, "u");
var NB_SINGLE_ONE_LINE = new RegExp(`^(?:${SRC_NB_JSON})*$`, "u");
var NB_SINGLE_MULTI_LINE = new RegExp(`^(?:${SRC_NB_JSON}|\\n)*$`, "u");
var BLOCK_SCALAR_CONTENT = new RegExp(`^(?:${SRC_NB_CHAR}|\\n)*$`, "u");
var DEFAULT_PRESENTER_OPTIONS = {
  indent: 2,
  seqNoIndent: false,
  seqInlineFirst: true,
  lineWidth: 80,
  flowBracketPadding: false,
  flowSkipCommaSpace: false,
  flowSkipColonSpace: false,
  quoteFlowKeys: false,
  quoteStyle: "single",
  forceQuotes: false,
  scalarStyleRules: Object.keys(DEFAULT_SCALAR_STYLE_RULES).map((name) => Reflect.get(DEFAULT_SCALAR_STYLE_RULES, name)),
  tagBeforeAnchor: false
};
var DEFAULT_DUMP_OPTIONS = {
  ...DEFAULT_PRESENTER_OPTIONS,
  schema: DUMP_SCHEMA,
  skipInvalid: false,
  noRefs: false,
  flowLevel: -1,
  sortKeys: false,
  transform: () => {
  }
};
var EVENT_DOCUMENT = EVENT_ID.DOCUMENT;
var EVENT_SEQUENCE = EVENT_ID.SEQUENCE;
var EVENT_MAPPING = EVENT_ID.MAPPING;
var EVENT_SCALAR = EVENT_ID.SCALAR;
var EVENT_ALIAS = EVENT_ID.ALIAS;
var EVENT_POP = EVENT_ID.POP;
var SCALAR_STYLE_PLAIN = SCALAR_STYLE.PLAIN;
var SCALAR_STYLE_SINGLE_QUOTED = SCALAR_STYLE.SINGLE_QUOTED;
var SCALAR_STYLE_DOUBLE_QUOTED = SCALAR_STYLE.DOUBLE_QUOTED;
var SCALAR_STYLE_LITERAL_BLOCK = SCALAR_STYLE.LITERAL_BLOCK;
var SCALAR_STYLE_FOLDED_BLOCK = SCALAR_STYLE.FOLDED_BLOCK;
var COLLECTION_STYLE_BLOCK = COLLECTION_STYLE.BLOCK;
var COLLECTION_STYLE_FLOW = COLLECTION_STYLE.FLOW;
var CHOMPING_CLIP = CHOMPING_MODE.CLIP;
var CHOMPING_STRIP = CHOMPING_MODE.STRIP;
var CHOMPING_KEEP = CHOMPING_MODE.KEEP;

// src/errors.js
var HttpError = class extends Error {
  constructor(status2, message) {
    super(message);
    this.status = status2;
  }
};
__name(HttpError, "HttpError");

// src/auth.js
var GOOGLE_CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
var ISSUERS = /* @__PURE__ */ new Set(["accounts.google.com", "https://accounts.google.com"]);
var CLOCK_SKEW_SECONDS = 60;
var DEFAULT_CERTS_TTL_MS = 60 * 60 * 1e3;
var certsCache = { keys: null, expires: 0 };
function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++)
    bytes[i] = binary.charCodeAt(i);
  return bytes;
}
__name(base64UrlToBytes, "base64UrlToBytes");
function decodeJson(part) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(part)));
}
__name(decodeJson, "decodeJson");
async function loadCerts(fetchFn, now, force) {
  if (!force && certsCache.keys && certsCache.expires > now)
    return certsCache.keys;
  const resp = await fetchFn(GOOGLE_CERTS_URL);
  if (!resp.ok)
    throw new HttpError(503, "Could not load Google signing keys");
  const { keys } = await resp.json();
  const maxAge = /max-age=(\d+)/.exec(resp.headers.get("Cache-Control") || "");
  certsCache = { keys, expires: now + (maxAge ? Number(maxAge[1]) * 1e3 : DEFAULT_CERTS_TTL_MS) };
  return keys;
}
__name(loadCerts, "loadCerts");
async function verifyGoogleIdToken(token, env, { now = Date.now(), fetchFn = fetch } = {}) {
  const invalid = /* @__PURE__ */ __name((reason) => new HttpError(401, `Invalid sign-in token (${reason})`), "invalid");
  if (!env.GOOGLE_CLIENT_ID)
    throw new HttpError(500, "Server is missing GOOGLE_CLIENT_ID");
  const parts = String(token || "").split(".");
  if (parts.length !== 3)
    throw invalid("format");
  let header;
  let payload;
  try {
    header = decodeJson(parts[0]);
    payload = decodeJson(parts[1]);
  } catch {
    throw invalid("format");
  }
  if (header.alg !== "RS256" || !header.kid)
    throw invalid("algorithm");
  let keys = await loadCerts(fetchFn, now, false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await loadCerts(fetchFn, now, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk)
    throw invalid("unknown key");
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    base64UrlToBytes(parts[2]),
    signed
  );
  if (!valid)
    throw invalid("signature");
  const nowSeconds = Math.floor(now / 1e3);
  if (!ISSUERS.has(payload.iss))
    throw invalid("issuer");
  if (payload.aud !== env.GOOGLE_CLIENT_ID)
    throw invalid("audience");
  if (typeof payload.exp !== "number" || payload.exp + CLOCK_SKEW_SECONDS < nowSeconds)
    throw invalid("expired");
  if (typeof payload.iat === "number" && payload.iat - CLOCK_SKEW_SECONDS > nowSeconds)
    throw invalid("issued in the future");
  if (!(payload.email_verified === true || payload.email_verified === "true"))
    throw invalid("email not verified");
  return payload;
}
__name(verifyGoogleIdToken, "verifyGoogleIdToken");
function adminEmails(env) {
  return String(env.ADMIN_EMAILS || "").split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean);
}
__name(adminEmails, "adminEmails");
var SESSION_PREFIX = "adm1";
var SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes)
    binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(bytesToBase64Url, "bytesToBase64Url");
async function sessionKey(env) {
  const secret = env.SESSION_SECRET || env.GITHUB_PAT;
  if (!secret)
    throw new HttpError(500, "Server is missing SESSION_SECRET");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`milifney-admin-session:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
__name(sessionKey, "sessionKey");
async function createSession(admin, env, now = Date.now()) {
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({
    email: admin.email,
    name: admin.name,
    exp: Math.floor(now / 1e3) + SESSION_TTL_SECONDS
  })));
  const signature = await crypto.subtle.sign("HMAC", await sessionKey(env), new TextEncoder().encode(`${SESSION_PREFIX}.${payload}`));
  return `${SESSION_PREFIX}.${payload}.${bytesToBase64Url(new Uint8Array(signature))}`;
}
__name(createSession, "createSession");
async function verifySession(token, env, now = Date.now()) {
  const invalid = /* @__PURE__ */ __name((reason) => new HttpError(401, `Invalid session (${reason})`), "invalid");
  const parts = String(token || "").split(".");
  if (parts.length !== 3 || parts[0] !== SESSION_PREFIX)
    throw invalid("format");
  const valid = await crypto.subtle.verify(
    "HMAC",
    await sessionKey(env),
    base64UrlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  );
  if (!valid)
    throw invalid("signature");
  let payload;
  try {
    payload = decodeJson(parts[1]);
  } catch {
    throw invalid("format");
  }
  if (typeof payload.exp !== "number" || payload.exp < Math.floor(now / 1e3))
    throw invalid("expired");
  return payload;
}
__name(verifySession, "verifySession");
async function requireAdmin(request, env, options) {
  const match = /^Bearer\s+(.+)$/i.exec(request.headers.get("Authorization") || "");
  if (!match)
    throw new HttpError(401, "Sign-in required");
  const token = match[1].trim();
  const payload = token.startsWith(`${SESSION_PREFIX}.`) ? await verifySession(token, env, options?.now) : await verifyGoogleIdToken(token, env, options);
  const email = String(payload.email || "").toLowerCase();
  if (!email || !adminEmails(env).includes(email))
    throw new HttpError(403, "This Google account is not an administrator");
  return { email, name: payload.name || email.split("@")[0] };
}
__name(requireAdmin, "requireAdmin");

// src/github.js
var GITHUB_REPO = "tsurdan/Milifney-100";
var BRANCH = "main";
var ADMIN_WORKFLOW = "admin-post.yml";
var API = "https://api.github.com";
async function github(env, path, init = {}, accept = "application/vnd.github+json") {
  const resp = await fetch(`${API}/repos/${GITHUB_REPO}${path}`, {
    ...init,
    headers: {
      "Authorization": `Bearer ${env.GITHUB_PAT}`,
      "Accept": accept,
      "User-Agent": "milifney100-admin-worker",
      "X-GitHub-Api-Version": "2022-11-28",
      ...init.body ? { "Content-Type": "application/json" } : {}
    }
  });
  if (!resp.ok && resp.status !== 204) {
    console.error("GitHub API error", path, resp.status, await resp.text());
    throw new HttpError(resp.status === 404 ? 404 : 502, "GitHub request failed");
  }
  return resp;
}
__name(github, "github");
var githubJson = /* @__PURE__ */ __name(async (env, path, init) => (await github(env, path, init)).json(), "githubJson");
var postsListing = { sha: null, names: [] };
async function findPostFile(env, slug2) {
  const root = await githubJson(env, `/git/trees/${BRANCH}`);
  const postsEntry = root.tree.find((entry) => entry.path === "_posts");
  if (!postsEntry)
    throw new HttpError(404, "Posts folder not found");
  if (postsListing.sha !== postsEntry.sha) {
    const tree = await githubJson(env, `/git/trees/${postsEntry.sha}`);
    postsListing = { sha: postsEntry.sha, names: tree.tree.map((entry) => entry.path) };
  }
  return postsListing.names.find((name) => name.endsWith(`-${slug2}.md`) && name.slice(11, -3) === slug2) || null;
}
__name(findPostFile, "findPostFile");
async function readFile(env, path) {
  const resp = await github(env, `/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${BRANCH}`, {}, "application/vnd.github.raw+json");
  return resp.text();
}
__name(readFile, "readFile");
var readPostFile = /* @__PURE__ */ __name((env, filename) => readFile(env, `_posts/${filename}`), "readPostFile");
async function commitFiles(env, files, message) {
  const entries = [];
  for (const file of files) {
    const blob = await githubJson(env, "/git/blobs", {
      method: "POST",
      body: JSON.stringify(file.base64 !== void 0 ? { content: file.base64, encoding: "base64" } : { content: file.content, encoding: "utf-8" })
    });
    entries.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await githubJson(env, `/git/ref/heads/${BRANCH}`);
    const parent = await githubJson(env, `/git/commits/${ref.object.sha}`);
    const tree = await githubJson(env, "/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree: entries })
    });
    const commit = await githubJson(env, "/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] })
    });
    try {
      await githubJson(env, `/git/refs/heads/${BRANCH}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false })
      });
      return commit.sha;
    } catch (err) {
      if (attempt === 2)
        throw err;
    }
  }
}
__name(commitFiles, "commitFiles");
async function dispatchAdminWorkflow(env) {
  await github(env, `/actions/workflows/${ADMIN_WORKFLOW}/dispatches`, {
    method: "POST",
    body: JSON.stringify({ ref: BRANCH })
  });
}
__name(dispatchAdminWorkflow, "dispatchAdminWorkflow");
async function latestAdminRuns(env) {
  const data2 = await githubJson(env, `/actions/workflows/${ADMIN_WORKFLOW}/runs?per_page=5`);
  return data2.workflow_runs.map((run) => ({
    id: run.id,
    status: run.status,
    conclusion: run.conclusion,
    created_at: run.created_at,
    url: run.html_url
  }));
}
__name(latestAdminRuns, "latestAdminRuns");

// src/game.js
var QUESTIONS = "_data/game_questions.yml";
var CHARACTERS = "_data/game_characters.yml";
var COLORS = "_data/game_colors.yml";
var ITEMS = "_data/game_items.yml";
var MOODS = ["bold", "social", "careful", "dreamer"];
var DRIVES = ["lead", "build", "create", "know"];
var PLACES = ["land", "city", "world", "spirit"];
var TOPICS = ["world", "yishuv", "city", "spirit"];
var GRADED = ["facts", "claims", "years", "words", "quotes", "why"];
var WITH_ANSWERS = ["facts", "words", "quotes", "why"];
var PERSONAL = ["mood", "drive"];
var SUBJECTS = ["land", "culture", "world", "sense"];
var KINDS = [...GRADED, ...PERSONAL, "photos"];
var MAX_LOG_BYTES = 4e3;
var ROUND_LENGTH = 12;
var PER_MINUTE = 20;
var SCHEMA = [
  `CREATE TABLE IF NOT EXISTS rounds (
    id TEXT PRIMARY KEY, day TEXT NOT NULL, nth INTEGER NOT NULL, gender TEXT NOT NULL, mobile INTEGER NOT NULL, source TEXT NOT NULL,
    answered INTEGER NOT NULL, correct INTEGER NOT NULL, done INTEGER NOT NULL,
    score INTEGER, character TEXT, mood TEXT, drive TEXT, photo TEXT, answers TEXT NOT NULL) WITHOUT ROWID`,
  // no separate index for the id: each round is two written rows, not three
  "DROP INDEX IF EXISTS rounds_day",
  // from an earlier version
  // the whole game in one row: how many times each thing happened (see countsOf)
  "CREATE TABLE IF NOT EXISTS tallies (id INTEGER PRIMARY KEY, data TEXT NOT NULL)"
];
var ready = /* @__PURE__ */ new WeakSet();
async function database(env) {
  if (!env.GAME_DB)
    return null;
  if (!ready.has(env.GAME_DB)) {
    await env.GAME_DB.batch(SCHEMA.map((sql) => env.GAME_DB.prepare(sql)));
    ready.add(env.GAME_DB);
  }
  return env.GAME_DB;
}
__name(database, "database");
var dayOf = /* @__PURE__ */ __name((ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(ms), "dayOf");
var whole = /* @__PURE__ */ __name((v, min, max) => Number.isInteger(v) && v >= min && v <= max, "whole");
var slug = /* @__PURE__ */ __name((v) => typeof v === "string" && /^[a-z0-9_-]{1,40}$/.test(v), "slug");
function parseRound(raw) {
  let r;
  try {
    r = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!r || typeof r !== "object" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(r.id))
    return null;
  if (!whole(r.nth, 1, 1e6) || !["m", "f"].includes(r.gender) || !Array.isArray(r.answers) || r.answers.length > ROUND_LENGTH)
    return null;
  const fine = r.answers.every((a) => Array.isArray(a) && a.length === 5 && /^[0-9a-f]{8}$/.test(a[0]) && whole(a[1], 1, 3) && whole(a[2], 0, 1) && typeof a[3] === "number" && a[3] >= 0 && a[3] <= 60 && whole(a[4], -1, 3));
  if (!fine)
    return null;
  const done = r.done === true;
  const s = done && r.sum && typeof r.sum === "object" ? r.sum : null;
  const mark = /* @__PURE__ */ __name((m) => m === void 0 || Array.isArray(m) && m.length === 2 && whole(m[1], 1, ROUND_LENGTH) && whole(m[0], 0, m[1]), "mark");
  if (s && !(SUBJECTS.every((k) => mark(s[k])) && whole(s.streak, 0, ROUND_LENGTH) && whole(s.finds, 0, ROUND_LENGTH)))
    return null;
  if (done && !(r.answers.length === ROUND_LENGTH && whole(r.score, 0, 1e3) && slug(r.character) && MOODS.includes(r.mood) && DRIVES.includes(r.drive) && slug(r.photo)))
    return null;
  const row = {
    id: r.id,
    nth: r.nth,
    gender: r.gender,
    mobile: r.mobile ? 1 : 0,
    source: typeof r.from === "string" && /^[a-z0-9.-]{1,80}$/i.test(r.from) ? r.from.toLowerCase().replace(/^www\./, "") : "",
    answered: r.answers.length,
    correct: r.answers.filter((a) => a[2]).length,
    done: done ? 1 : 0,
    score: done ? r.score : null,
    character: done ? r.character : null,
    mood: done ? r.mood : null,
    drive: done ? r.drive : null,
    photo: done ? r.photo : null,
    answers: JSON.stringify(r.answers)
  };
  return { row, results: done ? resultsOf(r, s) : null };
}
__name(parseRound, "parseRound");
function resultsOf(r, s) {
  let run = 0, longest = 0;
  for (const a of r.answers) {
    run = a[2] ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  const results = { score: Math.floor(r.score / 10), speed: Math.round(10 * r.answers.reduce((t, a) => t + a[3], 0) / r.answers.length), streak: longest };
  if (s) {
    results.finds = s.finds;
    for (const k of SUBJECTS)
      if (s[k] && s[k][1] > 1)
        results[k] = Math.round(100 * s[k][0] / s[k][1]);
  }
  return results;
}
__name(resultsOf, "resultsOf");
var recent = { minute: 0, counts: /* @__PURE__ */ new Map() };
function tooMany(address, now) {
  const minute = Math.floor(now / 6e4);
  if (recent.minute !== minute)
    recent = { minute, counts: /* @__PURE__ */ new Map() };
  const n = (recent.counts.get(address) || 0) + 1;
  recent.counts.set(address, n);
  return n > PER_MINUTE;
}
__name(tooMany, "tooMany");
async function logRound(request, env, now = Date.now()) {
  const [status2, body] = await record(request, env, now);
  return { status: status2, body };
}
__name(logRound, "logRound");
async function record(request, env, now) {
  if (request.headers.get("Origin") !== env.CORS_ORIGIN)
    return [403];
  if (Number(request.headers.get("Content-Length")) > MAX_LOG_BYTES)
    return [413];
  if (tooMany(request.headers.get("CF-Connecting-IP") || "", now))
    return [429];
  const raw = await request.text();
  if (raw.length > MAX_LOG_BYTES)
    return [413];
  const parsed = parseRound(raw);
  if (!parsed)
    return [400];
  const { row, results } = parsed, counts = countsOf(row, results);
  const db = await database(env);
  if (!db)
    return [204];
  const values = { id: row.id, day: dayOf(now), ...row };
  const names = Object.keys(values);
  const old = (await db.prepare("SELECT * FROM rounds WHERE id = ?").bind(row.id).run()).results[0];
  const fresh = !old || !old.done && row.answered >= old.answered;
  if (!fresh && !row.done)
    return [204];
  if (fresh && old)
    for (const [k, n] of Object.entries(countsOf(old)))
      counts[k] = (counts[k] || 0) - n;
  const saved = await db.batch(fresh ? [
    db.prepare(`INSERT OR REPLACE INTO rounds (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`).bind(...Object.values(values)),
    db.prepare(`INSERT OR IGNORE INTO tallies (id, data) VALUES (1, '{"vs":{}}')`),
    addition(db, counts)
  ] : [db.prepare("SELECT json_extract(data, '$.vs') AS vs FROM tallies WHERE id = 1")]);
  if (!row.done)
    return [204];
  return [200, others(JSON.parse(saved.at(-1).results[0]?.vs || "{}"), results)];
}
__name(record, "record");
var MEASURES = ["score", "speed", "streak", "finds", ...SUBJECTS];
function countsOf(row, results) {
  const counts = {};
  const add = /* @__PURE__ */ __name((k, n = 1) => {
    if (n)
      counts[k] = (counts[k] || 0) + n;
  }, "add");
  add("started");
  add("mobile", row.mobile);
  add("newcomers", row.nth === 1 ? 1 : 0);
  add(`gender:${row.gender}`);
  add(`source:${row.source || "direct"}`);
  for (const [key, , right, seconds, picked] of JSON.parse(row.answers)) {
    add(`q:${key}:${picked < 0 ? "late" : `c${picked}`}`);
    add(`q:${key}:correct`, right);
    add(`q:${key}:tenths`, Math.round(10 * seconds));
  }
  if (!row.done)
    add(`left:${row.answered}`);
  else {
    add("done");
    add("points", row.score);
    add("right", row.correct);
    for (const k of ["character", "mood", "drive", "photo"])
      add(`${k}:${row[k]}`);
    for (const [k, v] of Object.entries(results || {}))
      add(`vs:${k}:${v}`);
  }
  return counts;
}
__name(countsOf, "countsOf");
var FULL = 2e5;
var PLACES_IN_ADDITION = 105;
var adding = /* @__PURE__ */ __name((fn) => {
  let sql = "data";
  for (let i = 0; i < PLACES_IN_ADDITION; i += 15) {
    const pairs = Array.from({ length: 15 }, (_, n) => `json_extract(?1, '$[${i + n}][0]'), COALESCE(json_extract(data, json_extract(?1, '$[${i + n}][0]')), 0) + json_extract(?1, '$[${i + n}][1]')`);
    sql = `${fn}(${[sql, ...pairs].join(", ")})`;
  }
  return sql;
}, "adding");
var ADDITION = `UPDATE tallies SET data = CASE WHEN length(data) < ${FULL} THEN ${adding("json_set")} ELSE ${adding("json_replace")} END WHERE id = 1 RETURNING json_extract(data, '$.vs') AS vs`;
function addition(db, counts) {
  const pairs = Object.entries(counts).filter(([, n]) => n).map(([k, n]) => [k.startsWith("vs:") ? `$.vs."${k.slice(3)}"` : `$."${k}"`, n]);
  while (pairs.length < PLACES_IN_ADDITION)
    pairs.push(['$."spare"', 0]);
  return db.prepare(ADDITION).bind(JSON.stringify(pairs));
}
__name(addition, "addition");
function under(counts, name) {
  const found = {};
  for (const [k, n] of Object.entries(counts))
    if (n > 0 && k.startsWith(`${name}:`))
      found[k.slice(name.length + 1)] = n;
  return found;
}
__name(under, "under");
function others(counts, results) {
  for (const [k, v] of Object.entries(results))
    if (counts[`${k}:${v}`])
      counts[`${k}:${v}`]--;
  return Object.fromEntries(MEASURES.map((m) => [m, under(counts, m)]));
}
__name(others, "others");
async function stats(_body, env) {
  const db = await database(env);
  if (!db)
    return { success: true, connected: false };
  const counts = JSON.parse((await db.prepare("SELECT data FROM tallies WHERE id = 1").run()).results[0]?.data || "{}");
  const { started = 0, done = 0, mobile = 0, newcomers = 0, points = 0, right = 0 } = counts;
  const list = /* @__PURE__ */ __name((name) => Object.entries(under(counts, name)).map(([k, n]) => ({ name: k, n })).sort((a, b) => b.n - a.n), "list");
  const scores = {};
  for (const [v, n] of Object.entries(under(counts.vs || {}, "score"))) {
    const ten = Math.min(9, Math.floor(v / 10));
    scores[ten] = (scores[ten] || 0) + n;
  }
  const questions = {};
  for (const [k, n] of Object.entries(under(counts, "q"))) {
    const [key, what] = k.split(":");
    (questions[key] ||= { key, n: 0, correct: 0, tenths: 0, c0: 0, c1: 0, c2: 0, c3: 0, late: 0 })[what] = n;
  }
  return {
    success: true,
    connected: true,
    total: { started, done, mobile, newcomers, score: done ? points / done : null, correct: done ? right / done : null },
    left: list("left").map((x) => ({ ...x, name: Number(x.name) })),
    scores: Object.entries(scores).map(([k, n]) => ({ name: Number(k), n })),
    characters: list("character"),
    moods: list("mood"),
    drives: list("drive"),
    photos: list("photo"),
    genders: list("gender"),
    sources: list("source"),
    questions: Object.values(questions).map(({ tenths, ...q }) => {
      const n = q.c0 + q.c1 + q.c2 + q.c3 + q.late;
      return { ...q, n, seconds: tenths / 10 / n };
    }).filter((q) => q.n)
  };
}
__name(stats, "stats");
function keyOf(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h.toString(16).padStart(8, "0");
}
__name(keyOf, "keyOf");
var quoted = /* @__PURE__ */ new Set(["text", "quote", "alt", "source", "name", "line"]);
var plain = /* @__PURE__ */ __name((v) => Array.isArray(v) ? `[${v.map((x) => /^[a-z0-9_-]+$/.test(x) && !/^\d+$/.test(x) ? x : JSON.stringify(x)).join(", ")}]` : String(v), "plain");
var field = /* @__PURE__ */ __name((key, v) => `${key === "off" ? '"off"' : key}: ${quoted.has(key) ? JSON.stringify(v) : plain(v)}`, "field");
var same = /* @__PURE__ */ __name((a, b) => JSON.stringify(a) === JSON.stringify(b), "same");
function blocks(lines, kind) {
  let at = lines.indexOf(`${kind}:`);
  if (at < 0)
    throw new HttpError(422, `Missing section ${kind}`);
  const found = [];
  for (at++; at < lines.length && !/^\S/.test(lines[at].replace(/^#.*/, "")); at++) {
    if (lines[at].startsWith("  - "))
      found.push([at, at + 1]);
    else if (lines[at].startsWith("    "))
      found[found.length - 1][1] = at + 1;
  }
  return found;
}
__name(blocks, "blocks");
function writeQuestion(source, kind, index, question) {
  const lines = source.split("\n");
  const places = blocks(lines, kind);
  const text = Object.entries(question).map(([k, v], i) => `${i ? "    " : "  - "}${field(k, v)}`);
  const [from, to] = index < 0 ? [places[places.length - 1][1], places[places.length - 1][1]] : places[index];
  lines.splice(from, to - from, ...text);
  return lines.join("\n");
}
__name(writeQuestion, "writeQuestion");
function writeCharacter(source, character) {
  const lines = source.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`- {id: ${character.id},`));
  if (at < 0)
    throw new HttpError(422, `Missing character ${character.id}`);
  lines[at] = `- {${Object.entries(character).map(([k, v]) => field(k, v)).join(", ")}}`;
  return lines.join("\n");
}
__name(writeCharacter, "writeCharacter");
async function loadGame(env) {
  const [questions, characters, colors, items] = (await Promise.all([QUESTIONS, CHARACTERS, COLORS, ITEMS].map((f) => readFile(env, f)))).map((t) => t.replace(/\r\n/g, "\n"));
  return { text: { questions, characters }, questions: load(questions), characters: load(characters), colors: load(colors), items: load(items) };
}
__name(loadGame, "loadGame");
async function data(_body, env) {
  const { questions, characters, colors, items } = await loadGame(env);
  return { success: true, questions, characters, colors, items };
}
__name(data, "data");
var bad = /* @__PURE__ */ __name((message) => new HttpError(400, message), "bad");
function words(value, name, max) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (!text)
    throw bad(`\u05D7\u05E1\u05E8: ${name}`);
  if (text.length > max)
    throw bad(`\u05D0\u05E8\u05D5\u05DA \u05DE\u05D3\u05D9 (${text.length} \u05EA\u05D5\u05D5\u05D9\u05DD, \u05D0\u05E4\u05E9\u05E8 \u05E2\u05D3 ${max}): ${text}`);
  return text;
}
__name(words, "words");
function oneOf(value, list, name) {
  if (!list.includes(value))
    throw bad(`\u05E2\u05E8\u05DA \u05DC\u05D0 \u05EA\u05E7\u05D9\u05DF: ${name}`);
  return value;
}
__name(oneOf, "oneOf");
function four(value, name) {
  const list = (Array.isArray(value) ? value : []).map((a) => words(a, name, 27));
  if (list.length !== 4 || new Set(list).size !== 4)
    throw bad(`\u05E6\u05E8\u05D9\u05DA \u05D0\u05E8\u05D1\u05E2 \u05D0\u05E4\u05E9\u05E8\u05D5\u05D9\u05D5\u05EA \u05E9\u05D5\u05E0\u05D5\u05EA: ${name}`);
  return list;
}
__name(four, "four");
async function postKey(env, value) {
  const id = /(\d{10,25})\/?(?:[?#].*)?$/.exec(String(value || "").trim());
  const file = id && await findPostFile(env, id[1]);
  if (!file)
    throw bad("\u05D4\u05D9\u05D3\u05D9\u05E2\u05D4 \u05DC\u05D0 \u05E0\u05DE\u05E6\u05D0\u05D4 \u05D1\u05D0\u05EA\u05E8. \u05D4\u05D3\u05D1\u05D9\u05E7\u05D5 \u05D0\u05EA \u05D4\u05DB\u05EA\u05D5\u05D1\u05EA \u05E9\u05DC\u05D4.");
  return file.slice(0, -3);
}
__name(postKey, "postKey");
async function cleanQuestion(env, kind, input, old, game) {
  const q = { ...old };
  if (kind !== "photos")
    q.text = words(input.text, "\u05E0\u05D5\u05E1\u05D7 \u05D4\u05E9\u05D0\u05DC\u05D4", 62);
  if (GRADED.includes(kind))
    q.level = oneOf(input.level, [1, 2, 3], "\u05E8\u05DE\u05D4");
  if (GRADED.includes(kind) && kind !== "words")
    q.topic = oneOf(input.topic, TOPICS, "\u05E0\u05D5\u05E9\u05D0");
  if (kind === "words")
    q.quote = words(input.quote, "\u05D4\u05E6\u05D9\u05D8\u05D5\u05D8", 120);
  if (kind === "claims")
    q.real = oneOf(input.real, [true, false], "\u05D0\u05DE\u05EA \u05D0\u05D5 \u05D1\u05D3\u05D9\u05D4");
  if (kind === "years")
    q.year = oneOf(input.year, [1926, 2026], "\u05E9\u05E0\u05D4");
  if (WITH_ANSWERS.includes(kind)) {
    q.answers = four(input.answers, "\u05EA\u05E9\u05D5\u05D1\u05D5\u05EA");
    if (/^כמה |^בן כמה/.test(q.text) || /^[\d,.%]+$/.test(q.answers[0]))
      throw bad("\u05E9\u05D0\u05DC\u05D4 \u05E9\u05D4\u05EA\u05E9\u05D5\u05D1\u05D4 \u05DC\u05D4 \u05D4\u05D9\u05D0 \u05DE\u05E1\u05E4\u05E8 \u05DC\u05D0 \u05DE\u05EA\u05D0\u05D9\u05DE\u05D4 \u05DC\u05DE\u05E9\u05D7\u05E7");
  }
  if (PERSONAL.includes(kind))
    q.options = four(input.options, "\u05D0\u05E4\u05E9\u05E8\u05D5\u05D9\u05D5\u05EA");
  delete q.off;
  if (GRADED.includes(kind)) {
    if (kind === "claims" && !q.real) {
      delete q.post;
      if (q.item)
        throw bad("\u05D9\u05D3\u05D9\u05E2\u05D4 \u05DE\u05D5\u05DE\u05E6\u05D0\u05EA \u05DC\u05D0 \u05D9\u05DB\u05D5\u05DC\u05D4 \u05DC\u05EA\u05EA \u05D7\u05E4\u05E5");
    } else if (kind === "years" && q.year === 2026) {
      delete q.post;
      q.source = String(input.source || "").trim();
      if (!/^https:\/\/[^\s"]+$/.test(q.source) || !URL.canParse(q.source))
        throw bad("\u05DB\u05D5\u05EA\u05E8\u05EA \u05DE-2026 \u05E6\u05E8\u05D9\u05DB\u05D4 \u05E7\u05D9\u05E9\u05D5\u05E8 \u05DC\u05DE\u05E7\u05D5\u05E8 (https)");
    } else {
      delete q.source;
      if (input.post !== old?.post)
        q.post = await postKey(env, input.post);
      else if (!q.post)
        throw bad("\u05D7\u05E1\u05E8 \u05E7\u05D9\u05E9\u05D5\u05E8 \u05DC\u05D9\u05D3\u05D9\u05E2\u05D4");
    }
    if (kind === "years" && q.year === 1926 || kind === "claims" && q.real) {
      if (!q.post)
        throw bad("\u05D7\u05E1\u05E8 \u05E7\u05D9\u05E9\u05D5\u05E8 \u05DC\u05D9\u05D3\u05D9\u05E2\u05D4");
    }
  }
  if (input.off === true)
    q.off = true;
  const twin = KINDS.some((k) => game.questions[k].some((x) => x !== old && q.text && x.text === q.text));
  if (twin)
    throw bad(`\u05DB\u05D1\u05E8 \u05D9\u05E9 \u05E9\u05D0\u05DC\u05D4 \u05DB\u05D6\u05D0\u05EA: ${q.text}`);
  return q;
}
__name(cleanQuestion, "cleanQuestion");
async function cleanCharacter(env, input, old, game) {
  const c = {
    ...old,
    rank: oneOf(input.rank, [1, 2, 3, 4], "\u05D3\u05E8\u05D2\u05D4"),
    place: oneOf(input.place, PLACES, "\u05DE\u05E7\u05D5\u05DD"),
    mood: oneOf(input.mood, MOODS, "\u05D0\u05D5\u05E4\u05D9"),
    drive: oneOf(input.drive, DRIVES, "\u05DE\u05E0\u05D9\u05E2"),
    color: oneOf(input.color, Object.keys(game.colors), "\u05E6\u05D1\u05E2"),
    name: words(input.name, "\u05E9\u05DD", 30),
    line: words(input.line, "\u05EA\u05D9\u05D0\u05D5\u05E8", 160)
  };
  if (old.ghost && c.rank !== 4)
    throw bad(`${c.name}: \u05DE\u05D9 \u05E9\u05DB\u05D1\u05E8 \u05DE\u05EA \u05D1-1926 \u05D9\u05DB\u05D5\u05DC \u05DC\u05D4\u05D9\u05D5\u05EA \u05E8\u05E7 \u05D0\u05D2\u05D3\u05D9`);
  if (!input.post)
    delete c.post;
  else if (input.post !== old.post)
    c.post = await postKey(env, input.post);
  delete c.off;
  if (input.off === true)
    c.off = true;
  return c;
}
__name(cleanCharacter, "cleanCharacter");
function shortage(questions, characters) {
  const on = /* @__PURE__ */ __name((list) => list.filter((x) => !x.off), "on");
  const need = /* @__PURE__ */ __name((n, min, what) => n < min ? `\u05D7\u05D9\u05D9\u05D1\u05D9\u05DD \u05DC\u05D4\u05D9\u05E9\u05D0\u05E8 \u05DC\u05E4\u05D7\u05D5\u05EA ${min}: ${what}` : null, "need");
  const facts = on(questions.facts), photos = on(questions.photos), people = on(characters);
  return [
    ...["world", "spirit"].map((t) => need(facts.filter((q) => q.topic === t && q.level === 1).length, 5, `\u05E9\u05D0\u05DC\u05D5\u05EA \u05E7\u05DC\u05D5\u05EA \u05D1\u05E0\u05D5\u05E9\u05D0 ${t === "world" ? "\u05E2\u05D5\u05DC\u05DD" : "\u05EA\u05E8\u05D1\u05D5\u05EA \u05D5\u05E8\u05D5\u05D7"}`)),
    need(facts.filter((q) => ["yishuv", "city"].includes(q.topic) && q.level === 1).length, 10, "\u05E9\u05D0\u05DC\u05D5\u05EA \u05E7\u05DC\u05D5\u05EA \u05E2\u05DC \u05D4\u05D0\u05E8\u05E5"),
    need(on(questions.claims).filter((q) => q.level === 1).length, 5, "\u05E9\u05D0\u05DC\u05D5\u05EA \u05E7\u05DC\u05D5\u05EA \u05E9\u05DC \u05D0\u05DE\u05EA \u05D0\u05D5 \u05D1\u05D3\u05D9\u05D4"),
    ...["claims", "years"].map((k) => need(on(questions[k]).length, 20, k === "claims" ? "\u05E9\u05D0\u05DC\u05D5\u05EA \u05D0\u05DE\u05EA \u05D0\u05D5 \u05D1\u05D3\u05D9\u05D4" : "\u05E9\u05D0\u05DC\u05D5\u05EA 1926 \u05D0\u05D5 2026")),
    ...["words", "quotes", "why"].map((k) => need(on(questions[k]).length, 8, { words: "\u05E9\u05D0\u05DC\u05D5\u05EA \u05E2\u05D1\u05E8\u05D9\u05EA \u05E9\u05DC \u05D0\u05D6", quotes: "\u05E9\u05D0\u05DC\u05D5\u05EA \u05DE\u05D9 \u05D0\u05DE\u05E8", why: "\u05E9\u05D0\u05DC\u05D5\u05EA \u05DE\u05D3\u05D5\u05E2" }[k])),
    ...PERSONAL.map((k) => need(on(questions[k]).length, 5, "\u05E9\u05D0\u05DC\u05D5\u05EA \u05D0\u05D9\u05E9\u05D9\u05D5\u05EA \u05DE\u05DB\u05DC \u05E1\u05D5\u05D2")),
    ...["color", "bw"].flatMap((look) => PLACES.map((place) => need(photos.filter((p) => p.look === look && p.place === place).length, 2, "\u05EA\u05DE\u05D5\u05E0\u05D5\u05EA \u05DE\u05DB\u05DC \u05E1\u05D5\u05D2"))),
    ...["m", "f"].flatMap((g) => [1, 2, 3, 4].map((rank) => need(people.filter((c) => c.g === g && c.rank === rank).length, 1, `${g === "m" ? "\u05D2\u05D1\u05E8\u05D9\u05DD" : "\u05E0\u05E9\u05D9\u05DD"} \u05D1\u05D3\u05E8\u05D2\u05D4 ${rank}`)))
  ].filter(Boolean);
}
__name(shortage, "shortage");
async function save(body, env) {
  const changes = Array.isArray(body.changes) ? body.changes : [];
  if (!changes.length || changes.length > 200)
    throw bad("\u05D0\u05D9\u05DF \u05DE\u05D4 \u05DC\u05E9\u05DE\u05D5\u05E8");
  const game = await loadGame(env);
  let { questions: qText, characters: cText } = game.text;
  for (const change of changes) {
    if (!change?.value || typeof change.value !== "object")
      throw bad("\u05D1\u05E7\u05E9\u05D4 \u05DC\u05D0 \u05EA\u05E7\u05D9\u05E0\u05D4");
    if (change.type === "character") {
      const i = game.characters.findIndex((c) => c.id === change.id);
      if (i < 0)
        throw new HttpError(409, "\u05D4\u05D3\u05DE\u05D5\u05EA \u05DB\u05D1\u05E8 \u05DC\u05D0 \u05E7\u05D9\u05D9\u05DE\u05EA. \u05D8\u05E2\u05E0\u05D5 \u05D0\u05EA \u05D4\u05D3\u05E3 \u05DE\u05D7\u05D3\u05E9.");
      game.characters[i] = await cleanCharacter(env, change.value, game.characters[i], game);
      cText = writeCharacter(cText, game.characters[i]);
    } else {
      const list = game.questions[oneOf(change.kind, KINDS, "\u05E1\u05D5\u05D2 \u05E9\u05D0\u05DC\u05D4")];
      if (change.key === null && change.kind === "photos")
        throw bad("\u05D0\u05D9 \u05D0\u05E4\u05E9\u05E8 \u05DC\u05D4\u05D5\u05E1\u05D9\u05E3 \u05DB\u05D0\u05DF \u05EA\u05DE\u05D5\u05E0\u05D5\u05EA");
      const i = change.key === null ? -1 : list.findIndex((q2) => (q2.id || keyOf(q2.text)) === change.key);
      if (change.key !== null && i < 0)
        throw new HttpError(409, "\u05D4\u05E9\u05D0\u05DC\u05D4 \u05D4\u05E9\u05EA\u05E0\u05EA\u05D4 \u05D1\u05D9\u05E0\u05EA\u05D9\u05D9\u05DD. \u05D8\u05E2\u05E0\u05D5 \u05D0\u05EA \u05D4\u05D3\u05E3 \u05DE\u05D7\u05D3\u05E9.");
      const q = await cleanQuestion(env, change.kind, change.value, list[i], game);
      qText = writeQuestion(qText, change.kind, i, q);
      if (i < 0)
        list.push(q);
      else
        list[i] = q;
    }
  }
  const missing = shortage(game.questions, game.characters);
  if (missing.length)
    throw bad(missing[0]);
  const sorted = /* @__PURE__ */ __name((x) => JSON.stringify(x, (_, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v), "sorted");
  if (sorted(load(qText)) !== sorted(game.questions) || sorted(load(cText)) !== sorted(game.characters))
    throw new HttpError(500, "\u05D4\u05E9\u05DE\u05D9\u05E8\u05D4 \u05D1\u05D5\u05D8\u05DC\u05D4: \u05D4\u05E7\u05D5\u05D1\u05E5 \u05DC\u05D0 \u05E0\u05DB\u05EA\u05D1 \u05DB\u05DE\u05D5 \u05E9\u05E6\u05E8\u05D9\u05DA");
  const files = [];
  if (!same(qText, game.text.questions))
    files.push({ path: QUESTIONS, content: qText });
  if (!same(cText, game.text.characters))
    files.push({ path: CHARACTERS, content: cText });
  if (files.length)
    await commitFiles(env, files, `Admin: game, ${changes.length} change${changes.length > 1 ? "s" : ""}`);
  return { success: true, changed: files.length > 0, questions: game.questions, characters: game.characters };
}
__name(save, "save");
var GAME_ROUTES = {
  "/admin/game/stats": stats,
  "/admin/game/data": data,
  "/admin/game/save": save
};

// src/admin.js
var MAX_TEXT = 2e4;
var MAX_TITLE = 300;
var MAX_CAPTION = 300;
var MAX_IMAGES = 6;
var MAX_IMAGE_BYTES = 4 * 1024 * 1024;
var TWITTER_EPOCH = 1288834974657n;
var DELETED_PREFIX = "admin:deleted:";
var SLUG_RE = /^\d{10,25}$/;
var MD_IMAGE_LINE_RE = /^\s*!\[[^\]]*\]\([^)]*\)\s*$/;
function makeSnowflake(nowMs, randomBits = crypto.getRandomValues(new Uint32Array(1))[0]) {
  return String(BigInt(nowMs) - TWITTER_EPOCH << 22n | BigInt(randomBits & 4194303));
}
__name(makeSnowflake, "makeSnowflake");
function sniffImage(bytes) {
  const startsWith = /* @__PURE__ */ __name((...sig) => sig.every((b, i) => bytes[i] === b), "startsWith");
  if (startsWith(255, 216, 255))
    return "jpg";
  if (startsWith(137, 80, 78, 71))
    return "png";
  if (startsWith(71, 73, 70, 56))
    return "gif";
  if (startsWith(82, 73, 70, 70) && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80)
    return "webp";
  return null;
}
__name(sniffImage, "sniffImage");
function indentBareQuoteContinuations(yaml) {
  const lines = yaml.split("\n");
  const out = [];
  let inQuote = false;
  for (const line of lines) {
    out.push(inQuote && line.length > 0 && line[0] !== " " && line[0] !== "	" ? " " + line : line);
    for (let i = 0; i < line.length; i++) {
      if (line[i] === "\\")
        i++;
      else if (line[i] === '"')
        inQuote = !inQuote;
    }
  }
  return out.join("\n");
}
__name(indentBareQuoteContinuations, "indentBareQuoteContinuations");
function parsePostFile(raw) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw.replace(/\r\n/g, "\n"));
  if (!match)
    throw new HttpError(422, "Unreadable post file");
  let meta;
  try {
    meta = load(indentBareQuoteContinuations(match[1])) || {};
  } catch {
    throw new HttpError(422, "Unreadable post front matter");
  }
  return { meta, body: match[2] };
}
__name(parsePostFile, "parsePostFile");
function editableBody(body) {
  return body.split("\n").filter((line) => !MD_IMAGE_LINE_RE.test(line)).join("\n").trim();
}
__name(editableBody, "editableBody");
function requireSlug(value) {
  const slug2 = String(value || "");
  if (!SLUG_RE.test(slug2))
    throw new HttpError(400, "Invalid post id");
  return slug2;
}
__name(requireSlug, "requireSlug");
function requireTitle(value) {
  const title = String(value || "").replace(/\s+/g, " ").trim();
  if (!title)
    throw new HttpError(400, "\u05D7\u05E1\u05E8\u05D4 \u05DB\u05D5\u05EA\u05E8\u05EA");
  if (title.length > MAX_TITLE)
    throw new HttpError(400, "\u05D4\u05DB\u05D5\u05EA\u05E8\u05EA \u05D0\u05E8\u05D5\u05DB\u05D4 \u05DE\u05D3\u05D9");
  return title;
}
__name(requireTitle, "requireTitle");
function optionalBody(value) {
  if (value === void 0 || value === null)
    return void 0;
  const body = String(value).replace(/\r\n?/g, "\n").trim();
  if (body.length > MAX_TEXT)
    throw new HttpError(400, "\u05D4\u05D8\u05E7\u05E1\u05D8 \u05D0\u05E8\u05D5\u05DA \u05DE\u05D3\u05D9");
  return body;
}
__name(optionalBody, "optionalBody");
function optionalCaption(value) {
  if (value === void 0 || value === null)
    return void 0;
  const caption = String(value).replace(/\s+/g, " ").trim();
  if (caption.length > MAX_CAPTION)
    throw new HttpError(400, "\u05D4\u05DB\u05D9\u05EA\u05D5\u05D1 \u05D0\u05E8\u05D5\u05DA \u05DE\u05D3\u05D9");
  return caption;
}
__name(optionalCaption, "optionalCaption");
function decodeImage(input) {
  const base64 = String(input?.data || "").replace(/^data:[^,]*,/, "");
  let bytes;
  try {
    const binary = atob(base64);
    bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    throw new HttpError(400, "\u05EA\u05DE\u05D5\u05E0\u05D4 \u05DC\u05D0 \u05EA\u05E7\u05D9\u05E0\u05D4");
  }
  const ext = sniffImage(bytes);
  if (!ext)
    throw new HttpError(400, "\u05E1\u05D5\u05D2 \u05EA\u05DE\u05D5\u05E0\u05D4 \u05DC\u05D0 \u05E0\u05EA\u05DE\u05DA (JPG, PNG, GIF \u05D0\u05D5 WEBP)");
  if (bytes.length > MAX_IMAGE_BYTES)
    throw new HttpError(400, "\u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05D2\u05D3\u05D5\u05DC\u05D4 \u05DE\u05D3\u05D9");
  return { ext, base64 };
}
__name(decodeImage, "decodeImage");
function inboxFile(action, slug2, request, now) {
  return {
    path: `_admin_inbox/${now}-${action}-${slug2}.json`,
    content: JSON.stringify({ action, ...request, created_ms: now })
  };
}
__name(inboxFile, "inboxFile");
async function submit(env, files, message) {
  await commitFiles(env, files, message);
  await dispatchAdminWorkflow(env);
}
__name(submit, "submit");
async function requireExistingPost(env, slug2) {
  const filename = await findPostFile(env, slug2);
  if (!filename)
    throw new HttpError(404, "\u05D4\u05D9\u05D3\u05D9\u05E2\u05D4 \u05DC\u05D0 \u05E0\u05DE\u05E6\u05D0\u05D4");
  return filename;
}
__name(requireExistingPost, "requireExistingPost");
async function whoami(_body, env, admin) {
  return { success: true, email: admin.email, name: admin.name, session: await createSession(admin, env) };
}
__name(whoami, "whoami");
async function getPost(body, env) {
  const slug2 = requireSlug(body.slug);
  const filename = await requireExistingPost(env, slug2);
  const { meta, body: postBody } = parsePostFile(await readPostFile(env, filename));
  return {
    success: true,
    slug: slug2,
    title: String(meta.title || ""),
    body: editableBody(postBody),
    caption: String(meta.image_alt || ""),
    image: meta.image || "",
    published: meta.published !== false,
    manual: meta.manual === true
  };
}
__name(getPost, "getPost");
async function createPost(body, env) {
  const title = requireTitle(body.title);
  const text = optionalBody(body.body) || "";
  const caption = optionalCaption(body.caption) || "";
  const inputs = Array.isArray(body.images) ? body.images : [];
  if (inputs.length > MAX_IMAGES)
    throw new HttpError(400, "\u05D9\u05D5\u05EA\u05E8 \u05DE\u05D3\u05D9 \u05EA\u05DE\u05D5\u05E0\u05D5\u05EA");
  const images = inputs.map(decodeImage);
  const now = Date.now();
  const id = makeSnowflake(now);
  const files = images.map((image, index) => ({
    path: `assets/images/tweets/${index === 0 ? id : `${id}_${index}`}.${image.ext}`,
    base64: image.base64
  }));
  files.push(inboxFile("create", id, { id, title, body: text, caption, images: files.map((f) => f.path) }, now));
  await submit(env, files, `Admin: new post ${id}`);
  const date = new Date(now);
  const pad = /* @__PURE__ */ __name((n) => String(n).padStart(2, "0"), "pad");
  const url = `/${date.getUTCFullYear() - 100}/${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}/${id}/`;
  return { success: true, id, url };
}
__name(createPost, "createPost");
async function editPost(body, env) {
  const slug2 = requireSlug(body.slug);
  const title = requireTitle(body.title);
  const text = optionalBody(body.body);
  const caption = optionalCaption(body.caption);
  await requireExistingPost(env, slug2);
  const now = Date.now();
  const files = [];
  const request = { slug: slug2, title };
  if (text !== void 0)
    request.body = text;
  if (caption !== void 0)
    request.caption = caption;
  if (body.image) {
    const image = decodeImage(body.image);
    request.image = `assets/images/tweets/${slug2}-e${now}.${image.ext}`;
    files.push({ path: request.image, base64: image.base64 });
  }
  files.push(inboxFile("edit", slug2, request, now));
  await submit(env, files, `Admin: edit post ${slug2}`);
  return { success: true };
}
__name(editPost, "editPost");
async function deletePost(body, env) {
  const slug2 = requireSlug(body.slug);
  const hard = body.hard === true;
  await requireExistingPost(env, slug2);
  const now = Date.now();
  await submit(
    env,
    [inboxFile("delete", slug2, { slug: slug2, hard }, now)],
    `Admin: ${hard ? "delete" : "hide"} post ${slug2}`
  );
  if (env.DOCTORATE_KV) {
    if (hard) {
      await env.DOCTORATE_KV.delete(DELETED_PREFIX + slug2);
    } else {
      await env.DOCTORATE_KV.put(DELETED_PREFIX + slug2, JSON.stringify({
        slug: slug2,
        title: String(body.title || "").slice(0, 300),
        date: String(body.date || "").slice(0, 20),
        at: now
      }));
    }
  }
  return { success: true };
}
__name(deletePost, "deletePost");
async function restorePost(body, env) {
  const slug2 = requireSlug(body.slug);
  await requireExistingPost(env, slug2);
  await submit(env, [inboxFile("restore", slug2, { slug: slug2 }, Date.now())], `Admin: restore post ${slug2}`);
  if (env.DOCTORATE_KV)
    await env.DOCTORATE_KV.delete(DELETED_PREFIX + slug2);
  return { success: true };
}
__name(restorePost, "restorePost");
async function listDeleted(_body, env) {
  if (!env.DOCTORATE_KV)
    return { success: true, posts: [] };
  const { keys } = await env.DOCTORATE_KV.list({ prefix: DELETED_PREFIX, limit: 100 });
  const posts = (await Promise.all(keys.map((k) => env.DOCTORATE_KV.get(k.name, "json")))).filter(Boolean);
  posts.sort((a, b) => b.at - a.at);
  return { success: true, posts };
}
__name(listDeleted, "listDeleted");
async function status(_body, env) {
  return { success: true, runs: await latestAdminRuns(env) };
}
__name(status, "status");
var ROUTES = {
  "/admin/whoami": whoami,
  "/admin/post/get": getPost,
  "/admin/post/create": createPost,
  "/admin/post/edit": editPost,
  "/admin/post/delete": deletePost,
  "/admin/post/restore": restorePost,
  "/admin/post/deleted": listDeleted,
  "/admin/status": status,
  ...GAME_ROUTES
};
function adminRoute(pathname) {
  return ROUTES[pathname] || null;
}
__name(adminRoute, "adminRoute");

// src/doctorate.js
var SEARCH_URL = "https://api.fxtwitter.com/2/search";
var PREFIXES = ["\u05D3\u05D5\u05E7\u05D8\u05D5\u05E8\u05D8:", "\u05D3\u05D5\u05E7\u05D8\u05D5\u05E8\u05D8-"];
var MAX_AGE_MS = 3 * 60 * 60 * 1e3;
var SENT_KEY = "sent_ids";
var MAX_SENT = 100;
async function runDoctorateJob(env) {
  if (!env.DOCTORATE_KV || !env.TELEGRAM_BOT_TOKEN || !env.DOCTORATE_CHAT_ID) {
    console.error("Doctorate job: missing DOCTORATE_KV / TELEGRAM_BOT_TOKEN / DOCTORATE_CHAT_ID");
    return;
  }
  const resp = await fetch(`${SEARCH_URL}?q=${encodeURIComponent("\u05D3\u05D5\u05E7\u05D8\u05D5\u05E8\u05D8")}&feed=latest`, {
    headers: { "User-Agent": "milifney100-cron-worker" }
  });
  if (!resp.ok) {
    console.error("Doctorate job: search failed", resp.status);
    return;
  }
  const { results = [] } = await resp.json();
  const sent = JSON.parse(await env.DOCTORATE_KV.get(SENT_KEY) || "[]");
  const cutoff = Date.now() - MAX_AGE_MS;
  const fresh = results.filter((t) => t && t.id && typeof t.text === "string").filter((t) => PREFIXES.some((p) => t.text.startsWith(p))).filter((t) => (t.created_timestamp || 0) * 1e3 >= cutoff).filter((t) => !sent.includes(t.id)).sort((a, b) => BigInt(a.id) < BigInt(b.id) ? -1 : 1);
  for (const tweet of fresh) {
    const ok = await sendToTelegram(env, tweet.url || `https://x.com/i/status/${tweet.id}`);
    if (!ok)
      break;
    sent.push(tweet.id);
    await env.DOCTORATE_KV.put(SENT_KEY, JSON.stringify(sent.slice(-MAX_SENT)));
  }
}
__name(runDoctorateJob, "runDoctorateJob");
async function sendToTelegram(env, text) {
  const resp = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.DOCTORATE_CHAT_ID, text })
  });
  if (!resp.ok) {
    console.error("Doctorate job: Telegram send failed", resp.status, await resp.text());
  }
  return resp.ok;
}
__name(sendToTelegram, "sendToTelegram");

// src/index.js
var GITHUB_REPO2 = "tsurdan/Milifney-100";
var GITHUB_WORKFLOW = "fetch-tweets.yml";
var src_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowedOrigins = [env.CORS_ORIGIN, "http://localhost:4000", "http://127.0.0.1:4000"];
    const corsOrigin = allowedOrigins.includes(origin) ? origin : env.CORS_ORIGIN;
    const corsHeaders = {
      "Access-Control-Allow-Origin": corsOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
    }
    try {
      if (url.pathname === "/game/log") {
        const { status: status2, body: body2 } = await logRound(request, env);
        return body2 ? jsonResponse(body2, status2, corsHeaders) : new Response(null, { status: status2, headers: corsHeaders });
      }
      const isAdminPath = url.pathname === "/send-newsletter" || url.pathname.startsWith("/admin/");
      const admin = isAdminPath ? await requireAdmin(request, env) : null;
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: "Invalid JSON" }, 400, corsHeaders);
      }
      const adminHandler = adminRoute(url.pathname);
      if (adminHandler) {
        return jsonResponse(await adminHandler(body, env, admin), 200, corsHeaders);
      }
      switch (url.pathname) {
        case "/subscribe":
          return await handleSubscribe(body, env, corsHeaders);
        case "/unsubscribe":
          return await handleUnsubscribe(body, env, corsHeaders);
        case "/send-newsletter":
          return await handleSendNewsletter(body, env, corsHeaders);
        default:
          return jsonResponse({ error: "Not found" }, 404, corsHeaders);
      }
    } catch (err) {
      if (err && err.status) {
        return jsonResponse({ error: err.message }, err.status, corsHeaders);
      }
      console.error("Unhandled error:", err);
      return jsonResponse({ error: "Internal error" }, 500, corsHeaders);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(triggerGithubWorkflow(env));
    ctx.waitUntil(runDoctorateJob(env).catch((err) => console.error("Doctorate job failed:", err)));
  }
};
async function triggerGithubWorkflow(env) {
  const resp = await fetch(
    `https://api.github.com/repos/${GITHUB_REPO2}/actions/workflows/${GITHUB_WORKFLOW}/dispatches`,
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.GITHUB_PAT}`,
        "Accept": "application/vnd.github+json",
        "User-Agent": "milifney100-cron-worker",
        "X-GitHub-Api-Version": "2022-11-28"
      },
      body: JSON.stringify({ ref: "main" })
    }
  );
  if (!resp.ok) {
    console.error("Failed to trigger GitHub workflow:", resp.status, await resp.text());
  }
}
__name(triggerGithubWorkflow, "triggerGithubWorkflow");
async function handleSubscribe(body, env, corsHeaders) {
  const { email } = body;
  if (!email || !isValidEmail(email)) {
    return jsonResponse({ error: "\u05DB\u05EA\u05D5\u05D1\u05EA \u05DE\u05D9\u05D9\u05DC \u05DC\u05D0 \u05EA\u05E7\u05D9\u05E0\u05D4" }, 400, corsHeaders);
  }
  const resp = await brevoRequest(env, "POST", "/contacts", {
    email: email.trim().toLowerCase(),
    listIds: [parseInt(env.BREVO_LIST_ID)],
    updateEnabled: true
  });
  if (resp.ok || resp.status === 204) {
    return jsonResponse({ success: true, message: "\u05E0\u05E8\u05E9\u05DE\u05EA \u05D1\u05D4\u05E6\u05DC\u05D7\u05D4!" }, 200, corsHeaders);
  }
  const data2 = await resp.json().catch(() => ({}));
  if (data2.code === "duplicate_parameter") {
    return jsonResponse({ success: true, message: "\u05DB\u05D1\u05E8 \u05E8\u05E9\u05D5\u05DD/\u05D4 \u05DC\u05E0\u05D9\u05D5\u05D6\u05DC\u05D8\u05E8" }, 200, corsHeaders);
  }
  return jsonResponse({ error: "\u05E9\u05D2\u05D9\u05D0\u05D4 \u05D1\u05D4\u05E8\u05E9\u05DE\u05D4, \u05E0\u05E1\u05D5 \u05E9\u05D5\u05D1" }, 500, corsHeaders);
}
__name(handleSubscribe, "handleSubscribe");
async function handleUnsubscribe(body, env, corsHeaders) {
  const { email } = body;
  if (!email || !isValidEmail(email)) {
    return jsonResponse({ error: "\u05DB\u05EA\u05D5\u05D1\u05EA \u05DE\u05D9\u05D9\u05DC \u05DC\u05D0 \u05EA\u05E7\u05D9\u05E0\u05D4" }, 400, corsHeaders);
  }
  const resp = await brevoRequest(env, "POST", `/contacts/${encodeURIComponent(email.trim().toLowerCase())}`, {
    listIds: [parseInt(env.BREVO_LIST_ID)],
    unlinkListIds: [parseInt(env.BREVO_LIST_ID)]
  });
  return jsonResponse({ success: true, message: "\u05D4\u05D5\u05E1\u05E8\u05EA \u05DE\u05E8\u05E9\u05D9\u05DE\u05EA \u05D4\u05EA\u05E4\u05D5\u05E6\u05D4" }, 200, corsHeaders);
}
__name(handleUnsubscribe, "handleUnsubscribe");
async function handleSendNewsletter(body, env, corsHeaders) {
  const { subject, intro, articles } = body;
  if (!subject || !intro || !articles || !Array.isArray(articles) || articles.length === 0) {
    return jsonResponse({ error: "\u05D7\u05E1\u05E8\u05D9\u05DD \u05E9\u05D3\u05D5\u05EA: subject, intro, articles" }, 400, corsHeaders);
  }
  const htmlContent = buildEmailHtml(subject, intro, articles);
  const campaignResp = await brevoRequest(env, "POST", "/emailCampaigns", {
    name: `Newsletter - ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`,
    subject,
    sender: { name: "\u05D7\u05D3\u05E9\u05D5\u05EA \u05DE\u05DC\u05E4\u05E0\u05D9 \u05DE\u05D0\u05D4", email: "newsletter@milifney100.com" },
    type: "classic",
    htmlContent,
    recipients: { listIds: [parseInt(env.BREVO_LIST_ID)] }
  });
  if (!campaignResp.ok) {
    const err = await campaignResp.json().catch(() => ({}));
    return jsonResponse({ error: "\u05E9\u05D2\u05D9\u05D0\u05D4 \u05D1\u05D9\u05E6\u05D9\u05E8\u05EA \u05E7\u05DE\u05E4\u05D9\u05D9\u05DF", details: err }, 500, corsHeaders);
  }
  const campaign = await campaignResp.json();
  const sendResp = await brevoRequest(env, "POST", `/emailCampaigns/${campaign.id}/sendNow`, {});
  if (!sendResp.ok && sendResp.status !== 204) {
    return jsonResponse({ error: "\u05D4\u05E7\u05DE\u05E4\u05D9\u05D9\u05DF \u05E0\u05D5\u05E6\u05E8 \u05D0\u05DA \u05D4\u05E9\u05DC\u05D9\u05D7\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4" }, 500, corsHeaders);
  }
  return jsonResponse({ success: true, message: "\u05D4\u05E0\u05D9\u05D5\u05D6\u05DC\u05D8\u05E8 \u05E0\u05E9\u05DC\u05D7 \u05D1\u05D4\u05E6\u05DC\u05D7\u05D4!" }, 200, corsHeaders);
}
__name(handleSendNewsletter, "handleSendNewsletter");
function buildEmailHtml(subject, intro, articles) {
  const articleCards = articles.map((a) => `
    <tr>
      <td style="padding: 0 0 24px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #ffffff; border: 1px solid #d4c9b8; border-radius: 6px; overflow: hidden;">
          ${a.image ? `<tr><td><img src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" style="width: 100%; max-height: 200px; object-fit: cover; display: block;" /></td></tr>` : ""}
          <tr>
            <td style="padding: 16px 20px;">
              <p style="margin: 0 0 4px 0; font-size: 12px; color: #6b5b4f;">${escapeHtml(a.date || "")}</p>
              <h3 style="margin: 0 0 8px 0; font-size: 18px; color: #1a1a1a; font-weight: 700;">${escapeHtml(a.title)}</h3>
              <p style="margin: 0 0 12px 0; font-size: 14px; color: #333; line-height: 1.6;">${escapeHtml(a.excerpt || "")}</p>
              <a href="${escapeHtml(a.url)}" style="display: inline-block; padding: 8px 16px; background: #8b1a1a; color: #ffffff; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 600;">\u05E7\u05E8\u05D0\u05D5 \u05E2\u05D5\u05D3 \u2190</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `).join("");
  return `<!DOCTYPE html>
<html dir="rtl" lang="he">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0; padding: 0; background: #f5f0e8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; direction: rtl;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #f5f0e8; padding: 24px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; width: 100%;">
          <!-- Header -->
          <tr>
            <td style="padding: 24px; text-align: center; background: #1a1714; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; font-size: 24px; color: #ffffff; font-weight: 800;">\u05D7\u05D3\u05E9\u05D5\u05EA \u05DE\u05DC\u05E4\u05E0\u05D9 \u05DE\u05D0\u05D4</h1>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #d4c9b8;">\u05D4\u05D4\u05D9\u05E1\u05D8\u05D5\u05E8\u05D9\u05D4 \u05D7\u05D5\u05D6\u05E8\u05EA \u221E</p>
            </td>
          </tr>
          <!-- Intro -->
          <tr>
            <td style="padding: 24px 24px 16px 24px; background: #ffffff; border-right: 1px solid #d4c9b8; border-left: 1px solid #d4c9b8;">
              <p style="margin: 0; font-size: 15px; color: #1a1a1a; line-height: 1.8; white-space: pre-line;">${escapeHtml(intro)}</p>
            </td>
          </tr>
          <!-- Articles -->
          <tr>
            <td style="padding: 8px 24px 24px 24px; background: #ffffff; border-right: 1px solid #d4c9b8; border-left: 1px solid #d4c9b8;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${articleCards}
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 24px; background: #1a1714; border-radius: 0 0 8px 8px; text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #d4c9b8;">
                <a href="https://milifney100.com" style="color: #d4c9b8; text-decoration: underline;">\u05DC\u05D0\u05EA\u05E8</a> \xB7 
                <a href="https://x.com/Milifney100" style="color: #d4c9b8; text-decoration: underline;">X/Twitter</a> \xB7 
                <a href="https://t.me/milifney100" style="color: #d4c9b8; text-decoration: underline;">Telegram</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #8a7f72;">
                <a href="{{ unsubscribe }}" style="color: #8a7f72; text-decoration: underline;">\u05D4\u05E1\u05E8\u05D4 \u05DE\u05E8\u05E9\u05D9\u05DE\u05EA \u05D4\u05EA\u05E4\u05D5\u05E6\u05D4</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
__name(buildEmailHtml, "buildEmailHtml");
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
__name(isValidEmail, "isValidEmail");
function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml, "escapeHtml");
async function brevoRequest(env, method, path, body) {
  return fetch(`https://api.brevo.com/v3${path}`, {
    method,
    headers: {
      "api-key": env.BREVO_API_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: method !== "GET" ? JSON.stringify(body) : void 0
  });
}
__name(brevoRequest, "brevoRequest");
function jsonResponse(data2, status2, corsHeaders) {
  return new Response(JSON.stringify(data2), {
    status: status2,
    headers: { "Content-Type": "application/json", ...corsHeaders }
  });
}
__name(jsonResponse, "jsonResponse");
export {
  src_default as default
};
/*! Bundled license information:

js-yaml/dist/js-yaml.mjs:
  (*! js-yaml 5.5.0 https://github.com/nodeca/js-yaml @license MIT *)
*/
//# sourceMappingURL=index.js.map
