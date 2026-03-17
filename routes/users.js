var express = require("express");
var router = express.Router();
let { CreateUserValidator, validationResult } = require('../utils/validatorHandler')
let userModel = require("../schemas/users");
let userController = require('../controllers/users')
let {CheckLogin} = require('../utils/authHandler')


router.get("/",CheckLogin, async function (req, res, next) {
    let users = await userModel
      .find({ isDeleted: false })
      .populate({
        path: 'role',
        select: 'name'
      })
    res.send(users);
  });

router.get("/:id", async function (req, res, next) {
  try {
    let result = await userModel
      .find({ _id: req.params.id, isDeleted: false })
    if (result.length > 0) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});

router.post("/", CreateUserValidator, validationResult, async function (req, res, next) {
  try {
    let newItem = await userController.CreateAnUser(
      req.body.username, req.body.password, req.body.email, req.body.role
    )
    res.send(newItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.put("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await
      userModel.findByIdAndUpdate(id, req.body, { new: true });

    if (!updatedItem) return res.status(404).send({ message: "id not found" });

    let populated = await userModel
      .findById(updatedItem._id)
    res.send(populated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

router.delete("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

let { body } = require('express-validator');

// Change password route
router.post("/changepassword",
  CheckLogin,
  [
    body('newpassword').notEmpty().withMessage("newpassword khong duoc de trong")
      .isStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1
      }).withMessage("newpassword phai manh: it nhat 8 ki tu, 1 chu hoa, 1 chu thuong, 1 so, 1 ki tu dac biet")
  ],
  async function (req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    let { oldpassword, newpassword } = req.body;
    let user = req.user;
    let userController = require('../controllers/users');
    let result = await userController.ChangePassword(user._id, oldpassword, newpassword);
    if (result.success) {
      res.send({ message: "Đổi mật khẩu thành công" });
    } else {
      res.status(400).send({ message: result.message });
    }
  }
);

module.exports = router;