class Projects extends PodShop {

  // Project information
  arrayProjects = [];

  // show selected projects
  showSelectedProjects(className, style, projectId, selectNone, selectAll, enableChanges = false) {

    let selectedValue = false;

    let html = `
    <td
      class="one-line left"
    >
      <select 
        class="${className} center"
        ${(style) ? `style="${style}"` : ""}
        ${(enableChanges) ? '' : 'disabled'}
      >`;

    // Check if projects array is empty
    if (this.arrayProjects.length > 0) {
      this.arrayProjects.forEach((project) => {

        html += `
        <option 
          value=${project.projectId}
          ${(project.projectId === projectId) ? 'selected' : ''}
        >
          ${project.name}
        </option>`;
        if (project.projectId === projectId) selectedValue = true;
      });
    } else {

      html += `
      <option value="0" 
        selected
      >
        Velg Prosjekt
      </option>`;

      selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayProjects.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayProjects.length > 0)) {
      html += `
      <option 
        value=0
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectNone}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }
    html += `
      </select >
    </td>`;

    return html;
  }

  /*
  // Show projects
  showSelectedProjectsNew( className,label, projectId, selectNone, selectAll, enableChanges) {


    <div 
      class="field"
    >
      <label
        for="project"
      >
        Prosjekt
      </label>
      <select
        id="project"
      >
        <option>
          Utvendig vedlikehold
        </option>
      </select>
    </div>

    let selectedValue = false;

    let html = `
    <!-- start showSelectedProjectsNew -->
    <div 
      class="field"
    >
      <label for="project">
        ${label}
      </label>
      <select 
        id="project"
        class="${className}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    `;

    // Check if projects array is empty
    if (this.arrayProjects.length > 0) {
      this.arrayProjects.forEach((project) => {

        html += `
        <option 
          value=${project.projectId}
          ${(project.projectId === projectId) ? 'selected' : ''}
        >
          ${project.name.trim()}
        </option>`;
        if (project.projectId === projectId) selectedValue = true;
      });
    } else {

      // No projects
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen prosjekter
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayProjects.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(selectedValue) ? '' : 'selected'} 
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayProjects.length > 0)) {
      html += `
      <option 
        value=0
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectNone}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    html += `
      </select >
    </div>
    <!-- end showSelectedProjectsNew -->
    `;

    return html;
  }
  */

  // Show projects
  showSelectedProjectsNew(className, label, projectId, selectNone, selectAll, enableChanges) {

    let selectedValue = false;

    let html = `
    <!-- start showSelectedProjectsNew -->
    <div 
      class="field"
    >
      <label for="${className}">
        ${label}
      </label>
      <select 
        id="${className}"
        class="${className}"
        ${(enableChanges) ? '' : 'readonly'}
      >
    `;

    // Check if projects array is empty
    if (this.arrayProjects.length > 0) {
      this.arrayProjects.forEach((project) => {

        html += `
        <option 
          value=${project.projectId}
          ${(project.projectId === projectId) ? 'selected' : ''}
        >
          ${project.name.trim()}
        </option>`;
        if (project.projectId === projectId) selectedValue = true;
      });
    } else {

      // No projects
      html += `
      <option 
        value="0" 
         ${(selectedValue) ? '' : 'selected'} 
      >
        Ingen Prosjekter
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select all
    if (selectAll && (this.arrayProjects.length > 0)) {

      html += `
      <option 
        value=${this.nineNine}
        ${(selectedValue) ? '' : 'selected'} 
      >
        ${selectAll}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    // Select none
    if (selectNone && (this.arrayProjects.length > 0)) {
      html += `
      <option 
        value=0
        ${(!selectedValue) ? 'selected' : ''}
      >
        ${selectNone}
      </option>`;
      if (!selectedValue) selectedValue = true;
    }

    html += `
      </select >
    </div>
    <!-- end showSelectedProjectsNew -->
    `;

    return html;
  }

  // Find selected project id
  getSelectedProjectId(className) {

    let projectId = 0;

    // Check if HTML class exist
    if (isClassDefined(className)) {

      projectId = Number(document.querySelector(`.${className}`).value);
      projectId = (projectId === 0) ? this.arrayProjects.at(-1)?.projectId ?? 0 : projectId;
    } else {

      // Get last id in last object in project array
      projectId = (this.arrayProjects.length > 0) ? this.arrayProjects.at(-1)?.projectId ?? 0 : 0;
    }

    return projectId;
  }

  // Select project
  selectProjectId(projectId, className) {

    // Check if project id exist
    const objProjectNumber = this.arrayProjects.findIndex(project => project.projectId === projectId);
    if (objProjectNumber !== -1) {

      document.querySelector(`.select-${className}`).value = projectId;
      return true;
    } else {

      return false;
    }
  }

  // get projects
  async loadProjectsTable(condominiumId) {

    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'select',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error loading projects:", error);
    }
  }

  // Get the highest ID in the table
  async getHighestProjectId(condominiumId) {
    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestProjectId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error selecting projects:", error);
    }
  }

  // update project row in projects table
  async updateProjectsTable(projectId, user, name, accountId, amount) {

    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'update',
          projectId: projectId,
          user: user,
          name: name,
          accountId: accountId,
          amount: amount
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error updateing projects:", error);
    }
  }

  // insert project row in projects table
  async insertProjectsTable(condominiumId, user, name, accountId, amount) {

    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'insert',
          condominiumId: condominiumId,
          user: user,
          name: name,
          accountId: accountId,
          amount: amount
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error inserting projects:", error);
    }
  }
  // delete project row
  async deleteProjectsTable(projectId, user) {

    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      // POST request
      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'delete',
          projectId: projectId,
          user: user
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error deleting projects:", error);
    }
  }

  /*
  // Get the highest ID in the table
  async getHighestProjectId(projectId) {
    const URL = (this.serverStatus === 1)
      ? '/api/projects'
      : 'http://localhost:3001/projects';
    try {

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: 'highestProjectId',
          condominiumId: condominiumId
        })
      });
      if (!response.ok) throw new Error("Network error (projects)");
      this.arrayProjects = await response.json();
    } catch (error) {
      console.log("Error selecting projects:", error);
    }
  }
  */
}
