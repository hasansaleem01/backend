import { isValidObjectId } from "mongoose"
import { Likes as Like } from "../models/likes.models.js"
import { Video } from "../models/video.models.js"
import { Comment } from "../models/comment.models.js"
import { Tweet } from "../models/tweets.models.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const toggleLike = async ({ filter, createData, entityName }) => {
    const existingLike = await Like.findOne(filter)
    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id)
        return { status: 200, liked: false, message: `${entityName} unliked successfully` }
    }

    await Like.create(createData)
    return { status: 201, liked: true, message: `${entityName} liked successfully` }
}

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid Video ID")
    }

    const video = await Video.findById(videoId)
    if (!video) {
        throw new ApiError(404, "Video not found")
    }

    const result = await toggleLike({
        filter: { video: videoId, likedBy: req.user._id },
        createData: { video: videoId, likedBy: req.user._id },
        entityName: "Video"
    })

    return res.status(result.status).json(
        new ApiResponse(result.status, { liked: result.liked }, result.message)
    )
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid Comment ID")
    }

    const comment = await Comment.findById(commentId)
    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }

    const result = await toggleLike({
        filter: { comment: commentId, likedBy: req.user._id },
        createData: { comment: commentId, likedBy: req.user._id },
        entityName: "Comment"
    })

    return res.status(result.status).json(
        new ApiResponse(result.status, { liked: result.liked }, result.message)
    )
})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid Tweet ID")
    }

    const tweet = await Tweet.findById(tweetId)
    if (!tweet) {
        throw new ApiError(404, "Tweet not found")
    }

    const result = await toggleLike({
        filter: { tweet: tweetId, likedBy: req.user._id },
        createData: { tweet: tweetId, likedBy: req.user._id },
        entityName: "Tweet"
    })

    return res.status(result.status).json(
        new ApiResponse(result.status, { liked: result.liked }, result.message)
    )
})

const getLikedVideos = asyncHandler(async (req, res) => {
    const userId = req.user._id

    const likedVideos = await Like.find({
        likedBy: userId,
        video: {
            $exists: true,
            $ne: null
        }
    })
        .populate({
            path: "video",
            select: "title thumbnail videoFile duration views owner createdAt",
            populate: {
                path: "owner",
                select: "username fullname avatar"
            }
        })
        .sort({ createdAt: -1, _id: -1 })

    const videos = likedVideos
        .filter((like) => like.video !== null)
        .map((like) => like.video)

    return res.status(200).json(
        new ApiResponse(200, videos, "Liked videos fetched successfully")
    )
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}
