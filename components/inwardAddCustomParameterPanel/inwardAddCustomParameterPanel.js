$(document).ready(function(){
    var innerHtml2 = `<tr class="newParameterRow">
                        <td><input type="text" class="form-control parameterItemInput" name="description"></td>
                        <td><input type="text" class="form-control parameterItemInput" name="testRemarks"></td>
                        <td><input type="text" class="form-control parameterItemInput" name="testMethod"></td>
                        <td><input type="text" class="form-control parameterItemInput" name="specification"></td>
                        <td><input type="text" class="form-control parameterItemInput" name="remarks"></td>
                        <td><input type="number" class="form-control parameterItemInput" name="price"></td>    
                    </tr>`;
    $('#newParametersTableBody').empty();
    $('#newParametersTableBody').append(innerHtml2);
    $('#addCustomParametersBtn').on('click',function(){
        $('#newParametersTableBody').append(innerHtml2);   
    });
    
    $('#customParameter_saveBtn').on('click', function () {
        var selectedSamples = $('#addCustomParameter_sampleSelectList').val();
        var numberOfReadings = $('input[name="numberOfReadings"]').val();
        let selectedDataValues = $('#addCustomParameter_sampleSelectList').find('option:selected').map(function () {
            return $(this).data('value');
        }).get();

        console.log(selectedDataValues);
        var parametersData = [];

        // First, collect all non-empty parameter rows
        var validParameterRows = [];
        $('#newParametersTableBody .newParameterRow').each(function (index) {
            var row = $(this);
            // Read all values
            var description = row.find('input[name="description"]').val().trim();
            var testRemarks = row.find('input[name="testRemarks"]').val().trim();
            var testMethod = row.find('input[name="testMethod"]').val().trim();
            var specification = row.find('input[name="specification"]').val().trim();
            var planningStatus = row.find('input[name="remarks"]').val().trim();
            var price = row.find('input[name="price"]').val().trim();

            // Only add if any of the main fields are filled
            if (description || testRemarks || testMethod || specification || planningStatus || price) {
                validParameterRows.push({
                    description: description,
                    testRemarks: testRemarks,
                    testMethod: testMethod,
                    specification: specification,
                    planningStatus: planningStatus,
                    price: price
                });
            }
        });

        // If no valid parameter rows, return early
        if (validParameterRows.length === 0) {
            console.log('No valid parameter rows found');
            return;
        }

        // Now create parameter objects for each selected sample and each valid parameter row
        selectedSamples.forEach(function (sampleId, sampleIndex) {
            validParameterRows.forEach(function (parameterRow) {
                var parameterObj = {
                    labSample: { id: selectedDataValues[sampleIndex] },
                    numberOfReadings: numberOfReadings,
                    description: parameterRow.description,
                    testRemarks: parameterRow.testRemarks,
                    testMethod: parameterRow.testMethod,
                    specification: parameterRow.specification,
                    planningStatus: parameterRow.planningStatus,
                    price: parameterRow.price,
                    sampleId: sampleId,
                    request: { id: currentRequestId }
                };
                parametersData.push(parameterObj);
            });
        });

        if (parametersData.length === 0) {
            console.log('No parameters data to save');
            return;
        }

        console.log('Parameters Data:', parametersData);
        JSUTIL.callAJAXPost('/data/LabSampleRequestLineItem/upsert_multiple', JSON.stringify(parametersData), callBackAfterDataSave);
    });
});

function callBackAfterDataSave(response){
    console.log(response,"response");
    var jobj ={
            "fields" : "Description;LabSample.Id;NumberOfReadings;Specification;TestMethod;TestRemarks;Price;SampleId;Request.Id;PlanningStatus;",
            "conditions" : [`Request.Id= ${currentRequestId}`] ,
            "logic" : "{0}"
            
    }
    JSUTIL.callAJAXPost('/data/LabSampleRequestLineItem/list',JSON.stringify(jobj),callBackAfterDatalist);
}

function callBackAfterDatalist(response){
    console.log(response,"afterlist")
    var oldIds = [];
    $.each(currentRequestItemList,function(i,val){
        oldIds.push(val.id);
    });
    $.each(response,function(j,val2){
        if(!oldIds.includes(val2.id))
            currentRequestItemList.push(val2);
    });
    $('#select2-sampleSelectionForParameters-container').text('--none--');
    $('#select2-sampleSelectionForParameters-container').attr('title', '--none--');
    $('#sampleSelectionForParameters').val('').trigger('change');
    $('#allParametersTableBody').empty();
    $('#allParametersTable').hide();
    $('#inwardAddCustomParameterPanel').hide();
    $('#editRequestPanel').show();
}