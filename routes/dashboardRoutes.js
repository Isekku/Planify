const express = require('express');
const router = express.Router();
const {dashboard, decline, accept } = require('../controllers/dashboardController');
const { createNewUser, findUser, findUserWithLike, insertUser, getUserMeetings, getUserInvitations } = require('../models/user');
const { Meeting, findMeeting, getMeetingUsers, removeInvitation, acceptInvitation, createMeeting } = require('../models/event');

router.get("/dashboard", dashboard);

router.get("/api/invitations", async (req, res) => {
    if(!req.session.user) res.redirect("/signin");
    let result = await getUserInvitations(req.session.user.email);
    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

router.post("/api/invitations/accept", accept);

router.post("/api/invitations/decline", decline);

router.get("/api/participations", async (req,res) => {
    let result = await getUserMeetings(req.session.user.email);
    for(let row of result){
        row.users = await getMeetingUsers(row);
    }
    res.json(result);
});

module.exports = router;