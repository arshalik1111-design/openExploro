const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js")

// Reviews Routes
//  Post Reviews route
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(async (req, res) => {
    console.log;
    // First we get the id of the listing in whcih we have to add review
    let listing = await Listing.findById(req.params.id);
    // We create a newReview, and pass review in it that came from show.ejs
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    console.log(newReview);
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();
    req.flash("success", "New Review created!!");

    res.redirect(`/listings/${listing._id}`);

    // console.log("New review saved");
    // res.send("new review saved")
  }),
);

// Delete Reviews Route
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });

    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review deleted!!");

    res.redirect(`/listings/${id}`);
  }),
);

module.exports = router;
