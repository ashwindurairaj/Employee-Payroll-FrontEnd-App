$(document).ready(function () {
  // Load employees from localStorage
  let employees = JSON.parse(localStorage.getItem("employees")) || [];
  let currentPage = 1;
  const rowsPerPage = 10;
  let filteredEmployees = [...employees];

  // Check if we're editing an employee
  const urlParams = new URLSearchParams(window.location.search);
  const editIndex = urlParams.get('edit');
  const isEditing = editIndex !== null;

  // ----------------- Populate Date Dropdowns -----------------
  // Populate days (1–30)
  for (let i = 1; i <= 30; i++) {
    $("#daySelect").append(`<option value="${i}">${i}</option>`);
  }

  // Populate months (1–12)
  for (let i = 1; i <= 12; i++) {
    $("#monthSelect").append(`<option value="${i}">${i}</option>`);
  }

  // Populate years (2000–2030)
  for (let i = 2000; i <= 2030; i++) {
    $("#yearSelect").append(`<option value="${i}">${i}</option>`);
  }
  // ------------------------------------------------------------

  // If editing, populate the form with existing data
  if (isEditing && editIndex < employees.length) {
    const employee = employees[editIndex];
    
    // Update form title
    $("h4").text("Edit Employee Details");
    
    // Populate form fields
    $("#name").val(employee.name);
    
    // Select profile image
    $(`input[name='profile'][value='${employee.img}']`).prop('checked', true);
    
    // Select gender
    $(`input[name='gender'][value='${employee.gender}']`).prop('checked', true);
    
    // Select departments
    employee.department.forEach(dept => {
      $(`.dept[value='${dept}']`).prop('checked', true);
    });
    
    // Select salary
    $("#salary").val(employee.salary);
    
    // Parse and set start date
    if (employee.startDate) {
      const dateParts = employee.startDate.split('/');
      if (dateParts.length === 3) {
        $("#daySelect").val(parseInt(dateParts[0]));
        $("#monthSelect").val(parseInt(dateParts[1]));
        $("#yearSelect").val(parseInt(dateParts[2]));
      }
    }
    
    // Set notes
    $("#notes").val(employee.notes || '');
    
    // Update submit button text
    $("button[type='submit']").text("Update Employee");
  }

  // Render Table
  function renderTable(page) {
    $("#employeeTable").empty();
    const start = (page - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageEmployees = filteredEmployees.slice(start, end);

    pageEmployees.forEach((emp, index) => {
      const actualIndex = employees.findIndex(e => e === filteredEmployees[start + index]);
      let deptHTML = emp.department.map(dep => `<span class="department-badge">${dep}</span>`).join(" ");
      $("#employeeTable").append(`
        <tr>
          <td class="text-start">
            <img src="${emp.img}" class="rounded-circle me-2" style="width:40px;height:40px;"> 
            ${emp.name}
          </td>
          <td>${emp.gender}</td>
          <td>${deptHTML}</td>
          <td>${emp.salary}</td>
          <td>${emp.startDate}</td>
          <td>
            <button class="btn btn-sm edit-btn" data-index="${actualIndex}">
              <i class="fa-solid fa-pen" style="color: #87898c;"></i>
            </button>
            <button class="btn btn-sm delete-btn" data-index="${actualIndex}">
              <i class="fa-solid fa-trash" style="color:#87898c;"></i>
            </button>
          </td>
        </tr>
      `);
    });

    const totalPages = Math.ceil(filteredEmployees.length / rowsPerPage) || 1;
    $(".pagination .page-display").text(`${page} of ${totalPages}`);
    $(".pagination .prev-page").parent().toggleClass("disabled", page === 1);
    $(".pagination .next-page").parent().toggleClass("disabled", page === totalPages);
  }

  // Pagination
  $(".pagination .prev-page").click(function (e) {
    e.preventDefault();
    if (currentPage > 1) {
      currentPage--;
      renderTable(currentPage);
    }
  });

  $(".pagination .next-page").click(function (e) {
    e.preventDefault();
    if (currentPage < Math.ceil(filteredEmployees.length / rowsPerPage)) {
      currentPage++;
      renderTable(currentPage);
    }
  });

  // Search
  $("#searchBtn").click(function () {
    const input = $("#searchInput");
    if (input.width() === 0) {
      input.css({ width: "200px", opacity: 1 }).focus();
    } else {
      input.css({ width: 0, opacity: 0 }).val("");
      filteredEmployees = [...employees];
      currentPage = 1;
      renderTable(currentPage);
    }
  });

  $("#searchInput").on("input", function () {
    const searchText = $(this).val().toLowerCase();
    filteredEmployees = employees.filter(emp =>
      emp.name.toLowerCase().includes(searchText) ||
      emp.gender.toLowerCase().includes(searchText) ||
      emp.department.some(dep => dep.toLowerCase().includes(searchText)) ||
      emp.salary.toLowerCase().includes(searchText) ||
      emp.startDate.toLowerCase().includes(searchText)
    );
    currentPage = 1;
    renderTable(currentPage);
  });

  // Add User button
  $("#addUserBtn").click(function () {
    window.location.href = "adduser.html";
  });

  // Handle Edit button click
  $(document).on("click", ".edit-btn", function () {
    const index = $(this).data("index");
    window.location.href = `adduser.html?edit=${index}`;
  });

  // Handle Form Submission (Add or Edit)
  $("#employeeForm").on("submit", function (e) {
    e.preventDefault();

    const name = $("#name").val();
    const img = $("input[name='profile']:checked").val() || "./images/default.png";
    const gender = $("input[name='gender']:checked").val();
    const department = $(".dept:checked").map(function () { return $(this).val(); }).get();
    const salary = $("#salary").val();

    // Get date values
    const day = $("#daySelect").val();
    const month = $("#monthSelect").val();
    const year = $("#yearSelect").val();

    // Validate that all required fields are filled
    if (!name || !gender || department.length === 0 || !salary || !day || !month || !year) {
      alert("Please fill in all required fields.");
      return;
    }

    // Format date as DD/MM/YYYY
    const startDate = `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
    const notes = $("#notes").val();

    const employeeData = { name, img, gender, department, salary, startDate, notes };

    if (isEditing) {
      // Update existing employee
      employees[editIndex] = employeeData;
      localStorage.setItem("employees", JSON.stringify(employees));
      alert("Employee Updated Successfully!");
    } else {
      // Add new employee
      employees.push(employeeData);
      localStorage.setItem("employees", JSON.stringify(employees));
      alert("Employee Added Successfully!");
    }

    window.location.href = "index.html";
  });

  // Delete employee with confirmation
  let deleteIndex = null;

  // Open delete modal
  $(document).on("click", ".delete-btn", function () {
    deleteIndex = $(this).data("index");
    const empName = employees[deleteIndex]?.name || "";
    $("#deleteEmployeeName").text(empName);
    $("#deleteModal").modal("show");
  });

  // Confirm delete
  $("#confirmDeleteBtn").click(function () {
    if (deleteIndex !== null) {
      employees.splice(deleteIndex, 1);
      localStorage.setItem("employees", JSON.stringify(employees));
      filteredEmployees = [...employees];
      renderTable(currentPage);
      $("#deleteModal").modal("hide");
    }
  });

  // Initial render
  if ($("#employeeTable").length) {
    renderTable(currentPage);
  }
});