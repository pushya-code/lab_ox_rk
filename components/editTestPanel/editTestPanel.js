var btnClicked = '';
JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/division_data'), callbackAfterGetDivisionsEdit);
$(document).ready(function(){
    $('.select2').select2();
    $('#editTestSaveBtn').hide();
    $('#deleteTestBtn').on('click', function() {
        MODALUTIL.deleteConfirmModal(deleteTestCallback);
    });
    $('.recordEditBtn').on('click', function(){
        $(this).hide();
        $('#editTestSaveBtn').show();
    });
    $('#editTestSaveBtn').on('click', function() {
        const readingInput = $('.editTestInput[name="numberOfReadings"]');
        const value = parseInt(readingInput.val(), 10);
        if (value < 0) {
            readingInput.val(0); // Reset to 0 or valid default
            return; // Stop the save
        }
        JSUTIL.startSpinner();
        var testObj = JSUTIL.buildFormDataJSON('editTestInput');
        JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/LabService/update/' + currentTestId), JSON.stringify(testObj), callbackAfterTestCreateAndUpdate);
    });
    $('#testCloneBtn').on('click', function () {
        MODALUTIL.confirmationModal('Clone Confirmation', '', 'Are you sure you want to create an exact clone of this Test?', cloneTestCallback);
    });
    $('#serviceTestMethodsBtn').on('click', function () {
        var getUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + currentTestId);
        JSUTIL.callAJAXGet(getUrl, getServiceTestMethodCallback);
    });
    $('#saveServiceTestMethodBtn').on('click', function() {
        var tmObj = {};
        tmObj['name'] = $('.serviceTestMethodInput[name="Name"]').val();
        tmObj['description'] = $('.serviceTestMethodInput[name="Description"]').val();
        if(tmObj['name']) {
            var postUrl = JSUTIL.getUrl('/lb/services/create_service_testmethod?serviceId=' + currentTestId);
            JSUTIL.callAJAXPost(postUrl, JSON.stringify(tmObj), afterSaveServiceTestMethodHandle, null);
        }
    });
    $('#saveParameterTestMethodBtn').on('click', function() {
        var tmObj = {};
        tmObj['name'] = $('.testMethodInput[name="Name"]').val();
        tmObj['description'] = $('.testMethodInput[name="Description"]').val();
        if(tmObj['name']) {
            var postUrl = JSUTIL.getUrl('/lb/services/create_parameter_testmethod?parameterId=' + currentParameterId);
            JSUTIL.callAJAXPost(postUrl, JSON.stringify(tmObj), afterSaveTestMethodHandle, null);
        }
    });
    $('#newParameterBtn').on('click', function() {
        JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/division_data'), callbackAfterGetDivisions);
        $('#editTestPanel').hide();
        $('#allTestAndParametersPanel').hide();
        $('#newTestParameterPanel').show();
    });
    $('#allTestParameterTable').on('click', '.deleteParameterSelect', function() {
        elementToDelete = $(this).parent().parent();
        currentParameterId = $(this).attr('name');
        btnClicked = "deleteParameterSelect";
        MODALUTIL.deleteConfirmModal(deleteParameterCallback);
    });
    $('#allTestParameterTable').on('click', '.editParameterSelect', function() {
        currentParameterId = $(this).attr('name');
        $.each(currentParameterList, function(i, val) {
            if (currentParameterId.indexOf(val.id) >= 0) {
                currentParameterName = val.name;
            }
        });
        $.each(currentParameterList, function (i, val) {
            if(Number(currentParameterId) === val.id) {
                $('.editParameterInput[name="Name"]').val(val.name);
                $('.editParameterInput[name="Specification"]').val(val.specification);
                $('.editParameterInput[name="Price"]').val(val.price);
                $('.editParameterInput[name="Description"]').val(val.description);
                $('.editParameterInput[name="SamplingMethod"]').val(val.samplingMethod);
                $('.editParameterInput[name="NumberOfDecimals"]').val(val.numberOfDecimals);
                $('.editParameterInput[name="NumberOfReadings"]').val(val.numberOfReadings);
                $('.editParameterInput[name="RawDataReadings"]').val(val.rawDataReadings);
                $('.editParameterInput[name="MinLimit"]').val(val.minLimit);
                $('.editParameterInput[name="MaxLimit"]').val(val.maxLimit);
                $('.editParameterInput[name="Service.Id"]').val(currentTestId);
                $('.editParameterInput[name="ParameterGroup"]').val(val.parameterGroup);
                $('.editParameterInput[name="Formula"]').val(val.formula);
                $('.editParameterInput[name="Sequence"]').val(val.sequence);
                $('.editParameterInput[name="DefaultValues"]').val(val.defaultValues);
                $('.editParameterInput[name="Options"]').val(val.options);
                if(val.type != '') {
                    $('.editParameterInput[name="Type"]').select2('val', val.type);
                }
                if(val.unit != '') {
                    $('.editParameterInput[name="Unit"]').select2('val', val.unit);
                }
                if(val.division != '') {
                    $('.editParameterInput[name="Division"]').select2('val', val.division);
                }
                if(val.subDivision != '') {
                    $('.editParameterInput[name="SubDivision"]').select2('val', val.subDivision);
                }
                if(val.equipments != '') {
                    var condition = {
                        "fields": "Name",
                        "conditions": [`Id=${val.equipments}`],
                        "logic": "{0}"
                    }
                    JSUTIL.callAJAXPost(JSUTIL.getUrl('/data/Equipment/list'), JSON.stringify(condition), callbackAfterGetEquipment)
                    console.log(condition);
                }
                if(val.analyst != '') {
                    $('.editParameterInput[name="Analyst.Id"]').val(val.analyst.id);
                    $('.editParameterInput[name="Analyst.Id"]').parent().find('.selectSearchInputAutoComplete').val(val.analyst.name);
                }
                if(val.visibility != '') {
                    JSUTIL.setSelect2MultiValues(val.visibility, '.editParameterInput[name="Visibility"]');
                }
                $('#editParameterId').val(val.id);
                $('#parameterItemUnitList').empty();
                var innerHtml = '<option value="">--none--</option>';
                $.each(uomList, function(i,val){
                    innerHtml += '<option value="' + val.name + '">' + val.name + ' (' + val.description + ')' + '</option>';
                })
                $('#parameterItemUnitList').append(innerHtml);
                var getUrl = JSUTIL.getUrl('/lb/services/parameter_items?id=' + currentParameterId);
                JSUTIL.callAJAXGet(getUrl, getParameterItemsCallback);
            }
        });
        const input = document.querySelector('input[name="numberOfReadings"]');
        let value = parseInt(input.value, 10);

        // Prevent negative value programmatically
        if (value < 0 || isNaN(value)) {
            input.value = 0;
        }
        $('#editTestParameterPanel').show();
        $('#editTestPanel').hide();
    });
    $('#allTestParameterTable').on('click', '.measureOfUncertainityBtn', function () {
        currentParameterId = $(this).attr('name');
        var getUrl = JSUTIL.getUrl('/lb/services/parameter_uncertainity?id=' + currentParameterId);
        JSUTIL.callAJAXGet(getUrl, getParameterUcCallback);
    });
    $('#allTestParameterTable').on('click', '.parameterTestMethodsBtn', function () {
        currentParameterId = $(this).attr('name');
        var getUrl = JSUTIL.getUrl('/lb/services/parameter_testmethods?id=' + currentParameterId);
        JSUTIL.callAJAXGet(getUrl, getTestMethodCallback);
    });
}); 
function callbackAfterGetEquipment(response){
    console.log(response);
    $.each(response, function(i, val){
        $('.editParameterInput[name="Equipments"]').val(val.id);
        $('.editParameterInput[name="Equipments"]').parent().find('.selectSearchInputAutoComplete').val(val.name);
    });
}
function callbackAfterGetDivisions(response){
    $('#newDivisionList').empty();
    var innerHtml = '<option value="">--none--</option>';
    $.each(response.division, function(i,val){
        innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#newDivisionList').append(innerHtml);
    $('#newSubDivisionList').empty();
    var innerHtml2 = '<option value="">--none--</option>';
    $.each(response.subDivision, function(i,val){
        innerHtml2 += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#newSubDivisionList').append(innerHtml2);
    $('#newUnitList').empty();
    var innerHtml3 = '<option value="">--none--</option>';
    $.each(uomList, function(i,val){
        innerHtml3 += '<option value="' + val.name + '">' + val.name + ' (' + val.description + ')' + '</option>';
    })
    $('#newUnitList').append(innerHtml3);

}
function callbackAfterGetDivisionsEdit(response){
    $('#editDivisionList').empty();
    var innerHtml = '<option value="">--none--</option>';
    $.each(response.division, function(i,val){
        innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#editDivisionList').append(innerHtml);
    $('#editSubDivisionList').empty();
    var innerHtml2 = '<option value="">--none--</option>';
    $.each(response.subDivision, function(i,val){
        innerHtml2 += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#editSubDivisionList').append(innerHtml2);
    $('#editUnitList').empty();
    var innerHtml3 = '<option value="">--none--</option>';
    $.each(uomList, function(i,val){
        innerHtml3 += '<option value="' + val.name + '">' + val.name + ' (' + val.description + ')' + '</option>';
    })
    $('#editUnitList').append(innerHtml3);
}
function getParameterItemsCallback(response) {
    console.log(response);
    var innerHtml = '';
    $("#allParameterItemTable").empty();
    currentParameterItemList = response;
    $.each(response, function(i, val) {
        var piNumber = '';
        if(val.number) { piNumber += '(' + val.number + ')'; }
        innerHtml += '<tr>' +
            '<td><a class="btn btn-sm btn-danger btn-outline deleteLabParameterItem" style="padding: 1px 5px;margin-right: 7px;" id="' + val.id + '"><i class="fa fa-trash"></i></a>' +
            '<a type="button" class="btn btn-outline btn-warning deleteTrSelect editParameterItemSelect" style="margin-left: 5px;" name="' + val.id + '"><i class="fa fa-pencil "></i></a></td>' +
            '<td class="itemNum">' + val.name + ' ' + piNumber + '</td>' +
            '<td>' + val.sequence + '</td>' +
            '<td>' + val.type + '</td>' +
            '<td>' + val.appliesTo + '</td>' +
            '<td>' + val.numberOfReadings + '</td>' +
            '<td>' + val.formula + '</td>'
        if(val.testResult) {
            innerHtml += '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input type="checkbox" disabled checked><label></label></div></td>'
        } else {
            innerHtml += '<td><div class="checkbox" style="margin-top:0px;margin-bottom:0px;"><input type="checkbox" disabled><label></label></div></td>';
        }
        innerHtml += '</tr>';
    });
    $("#allParameterItemTable").append(innerHtml);

}
function cloneTestCallback() {
    var getUrl = JSUTIL.getUrl('/lb/services/clone?id=' + currentTestId);
    JSUTIL.callAJAXGet(getUrl, getTestCloneCallback);
}
function getTestCloneCallback(response) {
    console.info(response);
    location.reload();
}
function getServiceTestMethodCallback(response) {
    var innerHtml = '';
    $("#serviceTestMethodTable").empty();
    $.each(response, function(i, val) {
        innerHtml += '<tr>' +
            '<td><a class="btn btn-sm btn-danger btn-outline deleteLabTestMethod" id="' + val.id + '"><i class="fa fa-trash" style="font-size: 14px;"></i></a></td>'+
            '<td class="itemNum">' + val.name + '</td>' +
            '<td>' + val.type + '</td>' +
            '</tr>';
    });
    $("#serviceTestMethodTable").append(innerHtml);
    $('#serviceTestMethodModal').modal('show');
    $('.deleteLabTestMethod').on('click', function() {
        let currentId = $(this).attr('id');
        console.log(currentId);
        var getUrl = JSUTIL.getUrl('/lb/services/delete_parameter_testmethod?id=' + currentId);
        JSUTIL.callAJAXGet(getUrl, afterSaveServiceTestMethodHandle);
    });
}
function afterSaveServiceTestMethodHandle(response) {
    console.log(response);
    var getUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + currentTestId);
    JSUTIL.callAJAXGet(getUrl, getServiceTestMethodCallback);
    $('.serviceTestMethodInput[name="Name"]').val('');
    $('.serviceTestMethodInput[name="Description"]').val('');
}
function deleteTestCallback() {
    if(currentTestId != null && currentTestId != '') {
        var postUrl = JSUTIL.getUrl('/lb/services/delete?id=' + currentTestId);
        JSUTIL.callAJAXGet(postUrl, deleteTestCompleteCallback);
    }
}
function deleteTestCompleteCallback(response) {
    console.log(response);
    location.reload();
}
function getParameterUcCallback(objList) {
    $("#uncertainityTable").empty();
    var innerHtml = '';
    if(objList) {
        $.each(objList, function(i, val) {
            let itemName = '';
            if(val.uncertainity.equipment) { itemName = val.uncertainity.equipment.name; }
            else if(val.uncertainity.product) { itemName = val.uncertainity.product.name; }
            else { itemName = 'Type-A'; }
            innerHtml += '<tr>' + '<td><button type="button" class="btn btn-danger deleteTrSelect deleteUncertainitySelect" name="' + val.id + '"><i class="fa fa-trash"></i></button></td>' +
                '<td>' + JSUTIL.getDate(val.uncertainity.performedDate) + '</td>' +
                '<td>' + itemName + '</td>' +
                '<td>' + val.uncertainity.measuredValue + ' ' + val.uncertainity.measuredUnit + '</td>' +
                '<td>' + val.uncertainity.absoluteError + '</td>' +
                '<td>' + val.uncertainity.relativeUncertainity + '</td>' +
                '</tr>';
        });
        $("#uncertainityTable").append(innerHtml);
        $('#typeAUncertainityPanel').hide();
        $('#newUncertainityPanel').hide();
        $('#editTestPanel').hide();
        $("#uncertainityPanel").show();
    }
    $('.deleteCalibrationSelect').on('click', function() {
        elementToDelete = $(this).parent().parent();
        calibrationRecId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteCalibrationCallback);
    });
    $('.deleteUncertainitySelect').on('click', function() {
        elementToDelete = $(this).parent().parent();
        uncertainityRecId = $(this).attr('name');
        MODALUTIL.deleteConfirmModal(deleteUncertainityCallback);
    });
}
function getTestMethodCallback(response) {
    var innerHtml = '';
    $("#parameterTestMethodTable").empty();
    $.each(response, function(i, val) {
        innerHtml += '<tr>' +
            '<td><a class="btn btn-sm btn-danger btn-outline deleteLabTestMethod" style="margin-right: 7px;" id="' + val.id + '"><i class="fa fa-trash" style="font-size: 14px;"></i></a>' + 
            '<a class="btn btn-sm btn-success btn-outline openLabTestMethod" id="' + val.id + '"><i class="fa fa-file"></i></a></td>' +
            '<td class="itemNum">' + val.name + '</td>' +
            '<td>' + val.type + '</td>' +
            '</tr>';
    });
    $("#parameterTestMethodTable").append(innerHtml);
    $('#testMethodModal').modal('show');
    $('.deleteLabTestMethod').on('click', function() {
        let currentId = $(this).attr('id');
        var getUrl = JSUTIL.getUrl('/lb/services/delete_parameter_testmethod?id=' + currentId);
        JSUTIL.callAJAXGet(getUrl, afterSaveTestMethodHandle);
    });
    $('.openLabTestMethod').on('click', function() {
        $('.summernote').summernote({
            minHeight: 800,
            code: ''
        });
        currentTestMethodId = $(this).attr('id');
        var getUrl = JSUTIL.getUrl('/lb/services/test_method_content?id=' + currentTestMethodId);
        JSUTIL.callAJAXGet(getUrl, afterGetTestMethodHandle);
    });
}
function afterSaveTestMethodHandle() {
    var getUrl = JSUTIL.getUrl('/lb/services/parameter_testmethods?id=' + currentParameterId);
    JSUTIL.callAJAXGet(getUrl, getTestMethodCallback);
    $('.testMethodInput[name="Name"]').val('');
    $('.testMethodInput[name="Description"]').val('');
}
function afterGetTestMethodHandle(response) {
    if(response) {
        $('#testProcedureSummernote').summernote('code', response);
    }
    $('#testProcedurePanel').show();
    $('#editTestPanel').hide();
    $('#testMethodModal').modal('hide');
}