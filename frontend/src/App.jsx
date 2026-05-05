import { useState } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  FormControl,
  FormControlLabel,
  RadioGroup,
  FormHelperText,
  FormLabel,
  Radio,
  InputLabel,
  MenuItem,
  Select,
  Autocomplete,
} from "@mui/material";
import "./App.css";

function App() {
  const [student, setStudent] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    dept: "",
    hobbies: [],
  });
  // Step 1: Set both error and touched states
  const [error, setError] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    dept: "",
    hobbies: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    phone: false,
    gender: false,
    dept: false,
    hobbies: false,
  });
  const hobbies = [
    "blogging",
    "photography",
    "painting",
    "yoga",
    "swimming",
    "hiking",
    "coding",
    "language learning",
    "cooking",
  ];
  // Step 2: Build validate Engine
  const validate = (name, value) => {
    let error = "";
    switch (name) {
      case "name":
        if (!value.trim()) {
          error = "name is required";
        } else if (value.length < 3) {
          error = "name should have minimum than 3 letters";
        } else if (!/^[A-Za-z\s]+$/.test(value)) {
          error = "name should be in alphabets";
        }
        break;

      case "email":
        if (!value.trim()) {
          error = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = "Invalid Email Format";
        }
        break;

      case "phone":
        if (!value.trim()) {
          error = "Phone no required";
        } else if (!/^[0-9]{10}$/.test(value)) {
          error = "Invalid Phone Number";
        }
        break;

      case "gender":
        if (!value) error = "Gender Required";
        break;

      case "dept":
        if (!value) error = "Dept Required";
        break;

      case "hobbies":
        if (value.length > 3) error = "Select only 3 hobbies";
        break;

      default:
        break;
    }
    return error;
  };
  // Step 3:Update the input in all the given states
  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent({
      ...student,
      [name]: value,
    });
    setError((prev) => ({
      ...prev,
      [name]: validate(name, value),
    }));
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  };
  const handleSelectChange = (e, value) => {
    setStudent((prev) => ({
      ...prev,
      hobbies: value,
    }));
    setError((prev) => ({
      ...prev,
      hobbies: validate("hobbies", value),
    }));
    setTouched((prev) => ({
      ...prev,
      hobbies: true,
    }));
  };
  // Step 5:Check valdition another time
  const validateForm = () => {
    let newError = {};
    let newTouched = {};
    let isValid = true;
    // add the fields in newError
    Object.keys(student).forEach((field) => {
      const errorMessage = validate(field, student[field]);
      newError[field] = errorMessage;
      newTouched[field] = true;
      if (errorMessage) {
        isValid = false;
      }
    });
    // assign the newError to state Error
    setError(newError);
    setTouched(newTouched);
    // Check if every value in error is ""(no error)
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    console.log(student);
  };

  return (
    <>
      <Paper
        elevation={4}
        sx={{
          margin: "auto",
          width: 500,
          mt: 5,
          p: 4,
        }}
      >
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              textAlign: "center",
            }}
          >
            Student Registration
          </Typography>
          <TextField
            name="name"
            label="Name"
            value={student.name}
            onChange={handleChange}
            required
            // Changes to red if true
            error={touched.name && Boolean(error.name)}
            // Text that appears when error occurs
            helperText={touched.name && error.name}
          />
          <TextField
            name="email"
            label="Email"
            value={student.email}
            onChange={handleChange}
            required
            // Changes to red if true
            error={touched.email && Boolean(error.email)}
            // Text that appears when error occurs
            helperText={touched.email && error.email}
          />
          <TextField
            name="phone"
            label="Phone Number"
            value={student.phone}
            onChange={handleChange}
            required
            // Changes to red if true
            error={touched.phone && Boolean(error.phone)}
            // Text that appears when error occurs
            helperText={touched.phone && error.phone}
          />
          <FormControl error={touched.gender && !!error.gender}>
            <FormLabel>Gender *</FormLabel>
            <RadioGroup
              row
              name="gender"
              value={student.gender}
              onChange={handleChange}
            >
              <FormControlLabel value="male" control={<Radio />} label="Male" />
              <FormControlLabel
                value="female"
                control={<Radio />}
                label="Female"
              />
              <FormControlLabel
                value="others"
                control={<Radio />}
                label="Others"
              />
            </RadioGroup>
            {touched.gender && <FormHelperText>{error.gender}</FormHelperText>}
          </FormControl>
          <FormControl fullWidth error={touched.dept && !!error.dept}>
            <InputLabel>Department *</InputLabel>
            <Select
              name="dept"
              value={student.dept}
              label="Department"
              onChange={handleChange}
            >
              <MenuItem key="CSE" value="CSE">
                CSE
              </MenuItem>
              <MenuItem key="ECE" value="ECE">
                ECE
              </MenuItem>
              <MenuItem key="EEE" value="EEE">
                EEE
              </MenuItem>
              <MenuItem key="Mech" value="Mech">
                Mech
              </MenuItem>
            </Select>
            {touched.dept && <FormHelperText>{error.dept}</FormHelperText>}
          </FormControl>
          <Autocomplete
            multiple
            id="tags-standard"
            options={hobbies}
            value={student.hobbies}
            onChange={handleSelectChange}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="standard"
                label="Select Hobbies"
                placeholder="Hobbies"
                error={touched.hobbies && Boolean(error.hobbies)}
                helperText={touched.hobbies && error.hobbies}
              />
            )}
          />
          <Button variant="contained" type="submit">
            Submit
          </Button>
        </Box>
      </Paper>
    </>
  );
}

export default App;
