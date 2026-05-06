import {
  FormControl,
  Button,
  TextField,
  Typography,
  Box,
  Paper,
  InputLabel,
  Select,
  MenuItem,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormHelperText,
  Alert,
  Snackbar,
} from "@mui/material";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useState, useRef } from "react";
import axios from "axios";
import deptData from "./assets/depts.json"

function App() {
  const [employee, setEmployee] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    dept: "",
    designation: "",
    joiningDate: null,
    address: "",
  });

  const departments = deptData;
  const [designations, setDesignations] = useState([]);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [file, setFile] = useState(null);
  const [message,setMessage] = useState("")
  const fileInputRef = useRef(null);

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "name":
        if (!value.trim()) error = "Name is required";
        else if (value.length < 3) error = "Minimum 3 characters required";
        else if (!/^[A-Za-z\s]+$/.test(value))
          error = "name should be in alphabets";
        break;
      case "email":
        if (!value) error = "Email required";
        else if (!/\S+@\S+\.\S+/.test(value)) error = "Invalid email format";
        break;
      case "phone":
        if (!value) error = "Phone required";
        else if (!/^[0-9]{10}$/.test(value)) error = "Must be 10 digits";
        break;
      case "gender":
        if (!value) error = "Select gender";
        break;
      case "dept":
        if (!value) error = "Department required";
        break;
      case "designation":
        if (!value) error = "Designation required";
        break;
      case "joiningDate":
        if (!value) error = "Date required";
        else if (!dayjs(value).isValid()) error = "Invalid Date"
        else if(value.isBefore("1900-01-01")) error = "Invalid Date";
        break;
      case "address":
        if (!value) error = "Address required";
        else if(value.length < 10) error = "Invalid Address"
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmployee((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleDeptChange = (e) => {
    const value = e.target.value;
    setEmployee((prev) => ({ ...prev, dept: value, designation: "" }));
    setDesignations(departments[value] || []);
    setTouched((prev) => ({ ...prev, dept: true }));
    setErrors((prev) => ({
      ...prev,
      dept: validateField("dept", value),
      designation: "Designation required",
    }));
  };

  const handleDateChange = (value) => {
    setEmployee((prev) => ({ ...prev, joiningDate: value }));
    setTouched((prev) => ({ ...prev, joiningDate: true }));
    setErrors((prev) => ({
      ...prev,
      joiningDate: validateField("joiningDate", value),
    }));
  };

  const handleAgree = (e) => {
    const checked = e.target.checked;
    setAgree(checked);
    setErrors((prev) => ({
      ...prev,
      agree: checked ? "" : "You must agree to terms",
    }));
  };
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
  };

  const validateForm = () => {
    const newErrors = {};

    Object.keys(employee).forEach((field) => {
      const error = validateField(field, employee[field]);
      if (error) newErrors[field] = error;
    });

    if (!agree) newErrors.agree = "Accept terms";
    if (!file ) newErrors.resume = "File Required"

    setErrors(newErrors);

    const allTouched = {};
    Object.keys(employee).forEach((f) => (allTouched[f] = true));
    setTouched({ ...allTouched, agree: true,resume : true });

    return Object.keys(newErrors).length === 0;
  };
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      const formData = new FormData();
      console.log(employee.joiningDate)

      Object.keys(employee).forEach((key) => {
        formData.append(
          key,
          key === "joiningDate" && employee[key]
            ? employee[key].format("YYYY-MM-DD")
            : employee[key],
        );
      });

      if (file) {
        formData.append("resume", file);
      }
      console.log(formData);
      try {
         await axios.post(
          "http://localhost:8000/employee/",
          formData,
        ).then(response => {
            setMessage(response.data.message)
            setSuccess(true);
        })
        setAgree(false)
        
        setTimeout(() => {
          setEmployee({
            name: "",
            email: "",
            phone: "",
            gender: "",
            dept: "",
            designation: "",
            joiningDate: null,
            address: "",
          });
        }, 100);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } catch (error) {
        console.log(error);
      }
    }
  };

  const handleReset = () => {
    setEmployee({
      name: "",
      email: "",
      phone: "",
      gender: "",
      dept: "",
      designation: "",
      joiningDate: null,
      address: "",
    });
    setDesignations([]);
    setErrors({});
    setTouched({});
    setAgree(false);
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setAgree(false)
    setFile(null)
  };

  return (
    <Paper elevation={3} sx={{ width: 500, margin: "auto", mt: 5, p: 4 }}>
      <Snackbar
        open={success}
        autoHideDuration={3000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity="success" onClose={() => setSuccess(false)}>
          {message}
        </Alert>
      </Snackbar>
      <Typography
        variant="h5"
        mb={3}
        sx={{ textAlign: "center", fontWeight: "bold" }}
      >
        Employee Registration
      </Typography>
      <br />

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          name="name"
          label="Name"
          value={employee.name}
          onChange={handleChange}
          error={touched.name && !!errors.name}
          helperText={touched.name && errors.name}
        />

        <TextField
          name="email"
          label="Email"
          value={employee.email}
          onChange={handleChange}
          error={touched.email && !!errors.email}
          helperText={touched.email && errors.email}
        />

        <TextField
          name="phone"
          label="Phone"
          value={employee.phone}
          onChange={handleChange}
          error={touched.phone && !!errors.phone}
          helperText={touched.phone && errors.phone}
        />

        <FormControl error={touched.gender && !!errors.gender}>
          <FormLabel>Gender *</FormLabel>
          <RadioGroup
            row
            name="gender"
            value={employee.gender}
            onChange={handleChange}
          >
            <FormControlLabel value="male" control={<Radio />} label="Male" />
            <FormControlLabel
              value="female"
              control={<Radio />}
              label="Female"
            />
            <FormControlLabel value="other" control={<Radio />} label="Other" />
          </RadioGroup>
          {touched.gender && <FormHelperText>{errors.gender}</FormHelperText>}
        </FormControl>

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            label="Joining Date"
            value={employee.joiningDate}
            onChange={handleDateChange}
            slotProps={{
              textField: {
                error: touched.joiningDate && !!errors.joiningDate,
                helperText: touched.joiningDate && errors.joiningDate,
              },
            }}
          />
        </LocalizationProvider>

        <FormControl fullWidth error={touched.dept && !!errors.dept}>
          <InputLabel>Department *</InputLabel>
          <Select
            name="dept"
            value={employee.dept}
            label="Department"
            onChange={handleDeptChange}
          >
            {Object.keys(departments).map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </Select>
          {touched.dept && <FormHelperText>{errors.dept}</FormHelperText>}
        </FormControl>

        <FormControl
          fullWidth
          error={touched.designation && !!errors.designation}
          disabled={!employee.dept}
        >
          <InputLabel>Designation *</InputLabel>
          <Select
            name="designation"
            value={employee.designation}
            label="Designation"
            onChange={handleChange}
          >
            {designations.map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </Select>
          {touched.designation && (
            <FormHelperText>{errors.designation}</FormHelperText>
          )}
        </FormControl>

        <TextField
          name="address"
          label="Address"
          multiline
          rows={3}
          value={employee.address}
          onChange={handleChange}
          error={touched.address && !!errors.address}
          helperText={touched.address && errors.address}
        />
        
          <TextField
            type="file"
            onChange={handleFileChange}
            inputRef={fileInputRef}
            error={touched.resume && !!errors.resume}
            helperText={touched.resume && errors.resume}
          />

        <FormControl error={touched.agree && !!errors.agree}>
          <FormControlLabel
            control={<Checkbox checked={agree} onChange={handleAgree} />}
            label="I agree to company terms and conditions"
          />
          {touched.agree && <FormHelperText>{errors.agree}</FormHelperText>}
        </FormControl>

        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <Button variant="contained" type="submit" fullWidth>
            Submit
          </Button>
          <Button
            variant="outlined"
            onClick={handleReset}
            color="inherit"
            fullWidth
          >
            Reset
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default App;
