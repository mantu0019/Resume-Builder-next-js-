import mongoose, { Document } from "mongoose";
import bcrypt from "bcrypt";
import { Iuser } from "../types/user.type";


interface UserDocument extends Omit<Iuser,"_id">,Document{
  comparePass(candidatePassword:string):boolean
}






const userSchema = new mongoose.Schema<UserDocument>(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "name is required"],
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      require: [true, "email is required"],
    },
    password: {
      type: String,

      required: [true, "password is required"],
      minlength: [6, "minumum 6 charac required"],
    },
    mobile: {
      type: String,
      minlength: [10, "minium 10 charector required"],
      manlength: [10, "maximum 10 charector required"],
    },
  },
  { timestamps: true },
);

userSchema.pre("save", function ():void {
  if (!this.isModified("password")) return;
 
  this.password = bcrypt.hashSync(this.password, 10);
});

userSchema.methods.comparePass = function (candidatePassword: string):boolean {
  return bcrypt.compareSync(candidatePassword, this.password);
};

const userModel = mongoose.model("users", userSchema);

export default userModel;
