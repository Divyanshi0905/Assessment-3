// src/middleware/validationMiddleware.js
// One generic middleware factory used for body, query, and params.
// Usage: validationMiddleware(createReviewSchema)          -> validates req.body
//        validationMiddleware(getReviewsSchema, "query")   -> validates req.query
//        validationMiddleware(reviewIdSchema, "params")    -> validates req.params

const validationMiddleware = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // collect ALL errors, not just the first one
      stripUnknown: true, // drop fields not defined in the schema (mass-assignment guard)
      convert: true, // "5" -> 5, "true" -> true (needed for query strings)
    });

    if (error) {
      const messages = error.details.map((detail) => detail.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
        data: null,
      });
    }

    // Replace with the validated (and converted/defaulted) value so the
    // controller/service always works with clean data.
    req[property] = value;
    next();
  };
};

module.exports = validationMiddleware;
